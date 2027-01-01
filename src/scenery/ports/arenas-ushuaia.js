(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,TAU,mix,tint}=k;
  const {atlas,ashlar,brick,rubble,turf,both,face,ledge,windowBay,adult,relief,flag,arch}=k.shore;
  const {sin,cos,PI,abs}=Math;
  const milk=0xfff8dd,white=0xf5ffff,sky=0x9abdc7,red=0xe03c25,orange=0xff6a23,gold=0xffb521;
  const ocean=0x16416a,blue=0x185f9b,glass=0x224557,dark=0x192331,iron=0x333e44;
  const steel=0x66767d,silver=0xb6c4c6,wood=0x885230,tar=0x493128,moss=0x757340;
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(TAU*i/n,i));
  const beam=(m,a,b,r,c,mat=M.metal,n=5)=>m.rod(a,b,r,r,c,mat,n);
  const post=(m,x,z,y,h,r,c,mat=M.metal,n=6)=>beam(m,[x,y,z],[x,h,z],r,c,mat,n);
  function oval(m,x,y,z,w,h,d,c,mat=M.matte,n=8){
    const row=(v,f,k)=>ring(n,a=>[x+w*f*cos(a),y+v*h,z+d*f*sin(a),tint(c,k)]);
    const rows=[row(-.85,.524,.78),row(-.21,.97,.89),row(.27,.96,1.04),row(.81,.573,1.1)];
    m.skin(rows,mat);
    m.cap(rows[0],[x,y-h,z,tint(c,.73)],mat,true);
    m.cap(rows[3],[x,y+h,z,c],mat);
  }
  function fence(m,w,n,c=red){
    for(let i=0;i<=n;i++)post(m,(i/n-.5)*w,0,0,1.13,.061,c,M.metal,4);
    for(const y of [.22,.59,1.09])m.box(0,y,0,w+.12,.082,.084,c,M.metal);
  }
  function steps(m,h,n,w,c,rails=gold){
    const d=.296;
    for(let j=0;j<=n;j++){
      const y=h*(1-j/n);
      m.box(0,y-.089,d*j,w,.163,d+.017,c,M.metal);
      if(j%4===0||j===n)for(const s of both)post(m,s*w*.476,d*j,Math.max(-2,y-.23),y+1.08,.044,rails);
    }
    for(const s of both){
      const x=s*w*.476;
      beam(m,[x,h+1.08,0],[x,1.08,d*n],.062,rails);
      beam(m,[x,h-.168,0],[x,-.168,d*n],.122,iron,M.metal,4);
    }
  }

  // The airfoil has a thick, rounded leading edge and a sharpened
  // trailing edge. The wing tapers beyond the engine mounts.
  function wing(m,span,y,z,chord,c,tip,n,tail=false){
    for(const s of both){
      const frame=(u,b,d,t,w,color)=>ring(n,a=>{
        const f=cos(a),g=sin(a)*s;
        return [s*span*u,y+d+g*w*(1+.58*f),z+b+chord*t*f,tint(color,1+g*.153)];
      });
      const rows=[frame(0,0,0,1,chord*.16,c),frame(.41,.013,.024,1,chord*.159,c),
        frame(.846,-.12*chord,.125,.849,chord*.115,c),frame(.861,-.122*chord,.129,.842,chord*.113,tip),
        frame(.966,-.18*chord,.184,.692,chord*.094,tip),frame(1,-.22*chord,.2,.39,chord*.048,tip)];
      m.skin(rows,M.paint);
      m.cap(rows.at(-1),[s*span*1.006,y+.209,z-.23*chord,tip],M.paint);
      if(tail)continue;
      oval(m,s*span,y+.183,z+.031*chord,.083,.086,.173,s<0?red:0x50e891,M.light,6);
      if(n<10)continue;
      for(const t of [.49,.631,.811,.924]){
        const x=span*t*s;
        beam(m,[x,y+.01,z-.86*chord],[x,y-.187,z-.46*chord],.044,iron);
      }
    }
  }

  // The propeller shaft stays on the static engine. A three-blade
  // rotor and its yellow safety tips revolve about the actual hub.
  function propeller(m,world,s){
    const prop=world?world.move(m,t=>[0,0,0,0,0,t*6.32+s*.79]):m;
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.21*s;
      const row=(r,b,w,h,c)=>ring(6,t=>{
        const chord=b+w*cos(t);
        return [r*sin(a)+chord*cos(a),r*cos(a)-chord*sin(a),h*sin(t)+chord*.28,c];
      });
      prop.skin([row(.17,0,.071,.074,steel),row(.56,.067,.185,.07,dark),
        row(1.43,.145,.154,.039,iron),row(1.51,.141,.15,.038,gold),
        row(1.76,.047,.09,.028,gold),row(1.79,.019,.018,.02,gold)],M.metal);
    }
    oval(m,0,0,.046,.319,.326,.471,orange,M.paint,9);
  }

  function aircraft(m,world){
    // Section centre, breadth, height and trim. The cockpit narrows
    // above the windows, the raised tail cone meets the tailplane.
    const body=[[-9.14,1.34,.116,.148,red],[-8.37,1.24,.448,.41,red],
      [-7.3,1.08,.61,.587,white],[-5.19,.67,.892,.958,white],[-3.63,.37,1.165,1.27,white],
      [-2.74,.19,1.272,1.44,white],[1,.17,1.283,1.476,white],[3.82,.139,1.29,1.437,white],
      [4.67,.086,1.248,1.406,white],[5.49,-.22,1.171,1.02,white],
      [5.98,-.358,1.024,.82,red],[6.79,-.344,.803,.718,red],
      [7.47,-.463,.543,.47,red],[7.81,-.49,.161,.176,iron]];
    const rings=body.map(([z,y,w,h,c])=>ring(23,a=>{
      const v=sin(a),u=cos(a);
      const paint=v>.48?red:v>.24?ocean:c;
      return [u*w*(1+.097*v),y-v*h,z,paint];
    }));
    m.skin(rings,M.paint);
    m.cap(rings.at(-1),[0,-.496,7.89,iron],M.metal);
    m.cap(rings[0],[0,1.34,-9.22,red],M.paint,true);
    wing(m,11.86,1.436,.92,1.84,milk,red,16);
    wing(m,4.52,1.31,-7.36,.993,white,red,11,true);
    // Rudder sections follow the upward sweep of the empennage.
    m.turn([[1.22,.544,red,0,-6.84,4.53],[1.84,.438,red,0,-7.33,4.79],
      [3.38,.29,orange,0,-8.02,4.92],[3.67,.25,white,0,-8.19,5.21],
      [4.58,.18,ocean,0,-8.66,5.62],[4.92,.109,ocean,0,-8.81,7.93]],10,M.paint,false);
    oval(m,0,4.944,-9.01,.087,.102,.107,red,M.light,6);
    for(const s of both){
      const a=[.064*s,.497,6.061],b=[1.119*s,.295,5.747],
        d=[.064*s,1.327,5.103],c=[.968*s,1.043,5.058];
      m.quad(a,b,c,d,glass,M.glass);
      for(const [p,u]of [[a,b],[b,c],[c,d],[d,a]])beam(m,p,u,.062,iron);
      m.quad(b,[s*1.35,.17,4.097],[s*1.28,1.097,4.13],c,0x356780,M.glass);
      beam(m,[s*1.329,.146,4.097],[s*1.27,1.097,4.13],.087,iron);
      beam(m,[s*1.164,-.749,-.604],[s*6.253,1.375,.735],.133,silver);
      const f=m.at(s*1.298,.376,.01,s*PI/2);
      for(let j=0;j<7;j++){
        const x=s*(j*.983-3.414);
        const z=j===6?-.083:0;
        ledge(f,x,.062,z-.124,.729,.86,.149,iron,M.metal);
        face(f,x,.063,z+.033,.63,.733,0x31607c,M.glass);
        face(f,x,.32,z+.042,.55,.067,sky,M.glass);
      }
      for(const x of [-3.884,2.067])face(f,x*s,-.183,.029,.035,1.93,iron,M.paint);
      ledge(f,s*2.7,-.518,.014,.319,.071,.092,iron,M.metal);
      const e=m.at(s*4.74,1.328,.825);
      const section=(z,r,c)=>ring(14,a=>[r*cos(a),-r*sin(a),z,c]);
      e.skin([section(-2.056,.174,silver),section(-1.593,.485,milk),section(-.324,.693,white),
        section(1.335,.672,white),section(1.48,.679,red),section(2.587,.564,red),
        section(2.773,.481,iron),section(2.797,.236,iron),section(3.057,.195,silver)],M.metal);
      for(const t of both){
        const p=[t*.446,-.198,.271],q=[t*.774,-.331,-.292];
        e.rod(p,q,.199,.175,steel,M.metal,9,true);
        e.rod(p,[t*.782,-.332,-.315],.122,.13,dark,M.matte,8,true);
      }
      propeller(e.at(0,0,3.087),world,s);
    }
    const wheel=(x,z,r,y)=>{
      const s=x<0?-1:1;
      const p=[x,y,z];
      beam(m,[x*.37,-.84,z-.357],p,.136,steel);
      beam(m,[x*.71,-1.37,z+.62],p,.107,silver);
      const point=t=>[x+t*s,y,z];
      m.rod(point(-.191),point(.193),r,r,dark,M.matte,16,true);
      m.rod(point(.183),point(.211),r*.586,r*.59,silver,M.metal,12,true);
      m.rod(point(.209),point(.245),r*.329,r*.309,steel,M.metal,10,true);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        oval(m,x+.214*s,y+r*.444*sin(a),z+r*.444*cos(a),.024,.043,.043,iron,M.metal,4);
      }
      m.box(x,y-r+.091,z-r*.811,.632,.18,.242,gold,M.paint);
    };
    wheel(0,5.47,.445,-2.695);
    for(const s of both)wheel(s*2.47,-1.413,.656,-2.484);
    post(m,0,2.84,1.29,1.88,.036,steel);
    beam(m,[0,1.859,2.84],[0,4.95,-8.99],.012,iron);
    oval(m,0,-.29,7.68,.243,.211,.174,0xffefb5,M.light,9);
  }

  function aircraftBuoy(m){
    m.turn([[0,2.71,iron],[.37,2.86,orange],[.68,2.51,white],[1.04,.61,ocean],[3.85,.349,iron]],9,M.metal);
    const f=m.at(0,4,0,.148);
    const ringZ=(z,y,r,c)=>ring(10,a=>[r*cos(a),y-r*sin(a),z,c]);
    f.skin([ringZ(-4.3,.51,.157,red),ringZ(-3.29,.34,.34,white),ringZ(-.8,0,.747,white),
      ringZ(1.61,0,.79,white),ringZ(2.23,0,.737,ocean),ringZ(2.9,-.146,.552,red),
      ringZ(3.57,-.19,.103,red)],M.paint);
    wing(f,4.93,.61,.41,.867,white,red,8);
    wing(f,1.81,.49,-3.48,.51,red,red,6,true);
    f.turn([[.43,.272,red,0,-3.26,4.3],[1.07,.197,red,0,-3.88,3.09],
      [2.41,.138,ocean,0,-4.13,3.21]],6,M.paint);
    for(const s of both){
      const x=2.14*s;
      f.rod([x,.531,-.415],[x,.631,1.59],.283,.429,red,M.metal,8,true);
      beam(f,[x-.831,-.412,1.66],[x+.831,1.63,1.66],.149,dark);
      oval(f,x,.612,1.699,.243,.251,.298,gold,M.paint,6);
      beam(f,[.572*s,-.437,0],[3*s,.566,.442],.08,steel);
    }
  }

  // Long narrow wings kink at the wrist; closed, elliptical
  // sections keep their shape from below and on the return lap.
  function albatross(m,r,n=5){
    const p=(x,y,z)=>[x*r,y*r,z*r];
    oval(m,0,0,0,r*.113,r*.135,r*.413,white,M.matte,n);
    oval(m,0,.063*r,r*.396,r*.111,r*.113,r*.183,white,M.matte,n);
    m.rod(p(0,.044,.49),p(0,.011,.743),r*.058,r*.019,gold,M.matte,5,true);
    for(const s of both){
      const row=(x,y,z,w,t,c)=>ring(n,a=>[s*x*r,r*(y+s*t*sin(a)),
        r*(z+w*cos(a)),s*sin(a)<-.3&&x<1.46?milk:c]);
      m.skin([row(.052,0,.068,.195,.059,0x909a9d),row(.512,.218,.153,.177,.056,iron),
        row(1.01,.111,.156,.168,.049,dark),row(1.498,.231,.036,.105,.034,iron),
        row(1.733,.353,-.084,.033,.011,dark)],M.matte);
      m.tri(p(0,0,-.221),p(s*.181,.027,-.591),p(0,.067,-.574),iron,M.matte);
      if(r>2)oval(m,s*.087*r,.092*r,.491*r,.066,.071,.07,dark,M.glass,5);
    }
  }
  function crest(m){
    const row=(w,y,v,t,c)=>ring(14,a=>[w*cos(a),y+.18*cos(a*3),v+t*sin(a),c]);
    m.skin([row(3.36,.193,-.38,1.76,ocean),row(3.67,.75,-.4,1.92,blue),
      row(3.18,1.62,-.51,1.42,0x1e919d),row(2.96,2.95,-.57,.96,0x47c3d6),
      row(2.38,3.91,.083,.792,0x8ddfdd),row(1.48,4.47,.659,.58,white)],M.paint);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.527;
      oval(m,x,4.4-x*x*.186,.746,.511,.373,.567,white,M.paint,6);
    }
    albatross(m.at(0,4.76,.581,-.05),2.89,8);
  }

  // A pivoted windsock is anchored by the suspension bridle. The
  // radius diminishes along the flexible, drooping fabric tube.
  function windsock(m,h,world,phase){
    m.turn([[-.13,.37,iron],[.35,.37,steel],[.41,.169,red],[h,.089,silver]],7,M.metal);
    const g=world.move(m.at(0,h,0),t=>[0,0,0,.19*sin(t*.71+phase),0,.1*sin(1.91*t+phase)]);
    const layers=[];
    for(let i=0;i<=6;i++){
      const x=1.13+i*.536,r=.516-.047*i;
      layers.push(ring(10,a=>[x,r*sin(a)-.094*i-.013*i*i,r*cos(a),i%2?white:orange]));
      if(i){
        const stripe=layers[i-1].map(([x,y,z])=>[x,y,z,i%2?white:orange]);
        g.skin([stripe,layers[i]],M.fabric,false);
      }
    }
    for(let j=0;j<10;j++){
      if(j%2===0)beam(g,[0,0,0],layers[0][j],.026,iron);
      beam(g,layers[0][j],layers[0][(j+1)%10],.044,iron);
    }
  }

  function tower(m,world){
    const tan=0xc0ad8e;
    m.box(0,6.84,0,4.8,13.69,5.2,tan,ashlar);
    for(let i=0;i<4;i++){
      const side=m.at(0,0,0,i*PI/2),z=(i%2?2.4:2.6)+.02;
      for(const x of [-1.57,0,1.57])for(let j=0;j<4;j++){
        if(!j&&!x)ledge(side,0,1.34,z,1.31,2.68,.097,ocean,M.metal);
        else windowBay(side,x,1.89+3.18*j,z,.927,1.77,white,glass);
      }
    }
    m.turn([[12.96,2.89,steel],[13.46,3.99,iron],[13.71,4.13,red],
      [13.92,4.04,white]],12,M.metal,false);
    const section=(y,r,c)=>ring(12,a=>[r*cos(a),y,r*sin(a),c]);
    m.skin([section(13.84,2.88,iron),section(14.86,2.92,ocean),section(15.06,3.05,silver),
      section(17.16,3.56,sky),section(17.23,3.83,red),section(17.74,3.85,red)],M.metal,false);
    m.turn([[17.73,3.82,white],[18.07,3.43,white],[18.33,1.14,steel]],12,M.metal,false);
    for(let j=0;j<12;j++){
      const f=m.at(0,0,0,j*PI/6);
      const point=(y,r,a)=>[r*sin(a),y,r*cos(a)];
      f.quad(point(15.07,3.073,0),point(15.07,3.073,PI/6),
        point(17.119,3.592,PI/6),point(17.119,3.592,0),j%3?glass:0x4695af,51);
      beam(f,point(15.04,3.077,0),point(17.24,3.61,0),.081,silver);
      post(f,0,3.89,13.89,15.08,.056,iron);
      for(const y of [14.37,15.02])beam(f,point(y,3.89,0),point(y,3.89,PI/6),.046,iron);
    }
    m.turn([[18.15,.783,iron],[18.61,.777,white],[19.1,.251,silver],[19.69,.211,red]],8,M.metal);
    const dish=world.move(m.at(0,19.69,0),t=>[0,0,0,1.26*t]);
    dish.box(0,0,0,4.69,.373,.687,orange,M.paint);
    for(const s of both)dish.box(1.86*s,0,0,.606,.405,.731,white,M.paint);
    post(m,0,-2.87,17.87,22.17,.071,silver);
    oval(m,0,22.21,-2.87,.12,.17,.12,red,M.light);
  }

  function fuel(m){
    for(const z of [-2.14,2.14]){
      m.box(0,.35,z,3.83,.77,.71,0x697079,ashlar);
      for(const s of both)beam(m,[s*1.72,.44,z],[s*1.52,2.36,z],.125,iron);
    }
    const row=(z,r,c)=>ring(15,a=>[r*cos(a),2.21-r*sin(a),z,c]);
    const sections=[[-3.61,.189,silver],[-3.49,.914,silver],[-3.14,1.43,milk],
      [-2.97,1.523,milk],[-2.69,1.527,red],[2.69,1.527,red],[2.97,1.523,milk],
      [3.14,1.43,milk],[3.49,.914,silver],[3.61,.189,silver]];
    m.skin(sections.map(args=>row(...args)),M.metal);
    for(const z of [-2.15,0,2.15])m.skin([row(z-.1,1.555,steel),row(z+.1,1.555,silver)],M.metal);
    m.ladder(.477,3.59,.01,3.47);
    post(m,0,0,3.52,4.27,.33,iron);
    beam(m,[0,4.21,.07],[0,4.21,-3.96],.161,steel);
    post(m,0,-3.96,.29,4.27,.161,steel);
    m.box(-.71,1.09,3.66,1.02,2.12,.579,white,M.paint);
    face(m,-.71,1.62,3.98,.83,.492,iron,M.glass);
    face(m,-.71,.85,3.981,.84,.221,orange,M.paint);
  }

  function apron(m,q,world){
    const deck=atlas.pad(m,q,world,{r:21.61,h:2.86,ratio:.974,kind:"quay",color:0x72787a,top:0x979c98});
    // Sliding doors disappear behind the side bays. The half-outside
    // aeroplane and the roof trusses are visible through the opening.
    const hangar=deck.at(1.05,0,-6.47);
    const arc=(a,z)=>[12.64*cos(a),9.48+4.98*sin(a),z];
    for(let i=0;i<32;i++){
      const a=i*PI/32,b=(i+1)*PI/32;
      hangar.quad(arc(a,-6.35),arc(a,6.35),arc(b,6.35),arc(b,-6.35),
        tint(0xb33423,q(.84,1.18)),M.metal);
      beam(hangar,arc(a,-6.38),arc(a,6.38),.046,0xe4724e);
      for(const s of both){
        const z=6.01*s;
        hangar.tri([0,8.88,z],arc(a,z),arc(b,z),i%2?0x9c3627:red,M.metal);
        beam(hangar,arc(a,6.353*s),arc(b,6.353*s),.17,white);
      }
    }
    for(const s of both){
      const f=hangar.at(s*11.87,0,0,s*PI/2);
      f.box(0,4.75,0,12.12,9.5,.46,milk,M.metal);
      for(let j=0;j<21;j++)f.box(j*.57-5.7,4.462,.217,.078,8.93,.11,sky,M.metal);
      for(let j=0;j<5;j++)windowBay(f,(j-2)*2.281,6.41,.299,1.87,2.12,iron,glass);
      f.box(0,.762,.049,12.53,1.53,.61,ocean,M.paint);
      f.box(0,9.33,.16,12.72,.474,.579,red,M.metal);
      const door=hangar.at(s*9.39,0,6.148);
      for(let j=0;j<5;j++){
        const x=s*(j-2)*1.02;
        door.box(x,4.65,0,1.018,9.31,.254,j%2?sky:silver,M.metal);
        door.box(x-.389,4.69,.102,.049,9.17,.142,tint(iron,1.33),M.metal);
        ledge(door,x,6.91,.132,.866,1.88,.047,glass,51);
        door.box(x,.639,.17,1.011,.86,.09,orange,M.paint);
      }
      for(const y of [.249,9.27])door.box(0,y,.211,5.27,.19,.175,iron,M.metal);
      door.box(-s*2.502,4.656,.135,.18,9.49,.33,red,M.paint);
      for(const z of [-5.71,-1.89,1.88,5.65]){
        const edge=hangar.at(0,0,z);
        post(edge,11.27*s,0,0,9.44,.15,iron);
        beam(edge,[11.27*s,6.49,0],[7.74*s,9.62,0],.139,iron);
        beam(edge,[0,9.46,0],[11.52*s,9.46,0],.176,iron);
        edge.box(s*5,9.27,0,3.39,.093,.465,0xffdb94,M.light);
      }
    }
    const rear=hangar.at(0,0,-5.911,PI);
    rear.box(0,4.67,0,23.96,9.36,.349,sky,M.metal);
    rear.box(0,.66,0,24.26,1.31,.42,ocean,M.paint);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*2.31;
      windowBay(rear,x,6.68,.189,1.78,1.96,white,glass);
      rear.box(x+1.01,4.89,.21,.115,9.37,.176,steel,M.metal);
      face(rear,x,6.61,-.19,1.77,1.98,0xe1944a,51);
      if(i%3===0)ledge(rear,x,1.51,.23,1.68,3.05,.153,0x29496a,M.paint);
    }
    for(const side of [0,PI]){
      const f=hangar.at(0,0,0,side).at(0,9.16,6.529);
      f.box(0,1.38,0,20.54,2.69,.484,0x13476a,M.metal);
      f.box(0,2.73,0,20.76,.161,.587,white,M.metal);
      f.box(0,.074,0,20.76,.131,.587,silver,M.metal);
      relief(f.at(.173,.603,.255),"PUNTA ARENAS",1.469,white,M.paint,1.068);
      for(const x of [-9.39,9.39]){
        f.box(x,1.37,.276,.54,1.89,.102,orange,M.paint);
        for(const y of [.553,2.27])oval(f,x,y,.33,.13,.122,.093,milk,M.light,5);
      }
    }
    // Painted centreline and segmented apron safety envelope.
    for(const s of both){
      const edge=deck.at(0,0,0,-.262);
      edge.box(7.46*s,.011,7,.122,.033,13.18,white,M.paint);
      for(let i=0;i<11;i++)edge.box(.179*s,.019,1.24+i*1.49,.146,.039,.873,gold,M.paint);
      for(let j=0;j<9;j++){
        const a=deck.at(0,0,0,(j+.46)*s*PI/9);
        const lamp=a.at(0,0,19.41);
        lamp.turn([[-.036,.218,iron],[.132,.173,steel],[.155,.124,milk],
          [.369,.123,0x62c9ee],[.413,.094,silver]],7,M.metal);
        oval(lamp,0,.266,0,.144,.123,.144,0x7ad4ee,M.light,5);
      }
    }
    aircraft(deck.at(-.272,3.14,8.24,-.298),world);
    tower(deck.at(-14.48,0,-3.18),world);
    fuel(deck.at(14.86,0,4.45,-.279));
    windsock(deck.at(13.71,0,-8.22,.079),14.9,world,.41);
    for(const s of both){
      const shed=deck.at(s*14.64,0,8.49,.381*s);
      for(let j=0;j<4;j++){
        const b=shed.at((j%2)*.815,0,Math.floor(j/2)*.82);
        b.turn([[0,.327,iron],[.059,.354,ocean],[.43,.347,blue],[.63,.357,white],
          [.864,.347,orange],[.934,.356,iron]],9,M.metal);
      }
      adult(shed.at(1.43,0,.681,1.05),1.81,orange);
    }
    const crew=deck.at(-9.85,0,10.06,.395);
    crew.box(0,.91,0,3.16,1.248,1.673,gold,M.metal);
    crew.box(0,1.81,0,2.016,.516,1.28,white,M.paint);
    for(const s of both)for(const t of both)crew.rod([1.13*s,.329,.756*t],
      [1.13*s,.329,.973*t],.328,.329,iron,M.matte,9,true);
    for(const s of both){
      const flank=crew.at(0,0,0,s===1?0:PI);
      flank.box(0,1.891,.657,1.897,.28,.044,glass,M.glass);
      flank.box(.26,1.84,.687,.051,.451,.052,iron,M.metal);
      flank.box(0,.847,.854,2.77,.178,.068,white,M.paint);
      for(const x of [-1.12,1.12]){
        flank.box(x,.97,.866,.24,.21,.091,iron,M.metal);
        flank.box(x,1.161,.873,.248,.18,.083,x>0?red:milk,M.light);
        flank.rod([x,.329,.924],[x,.329,.999],.162,.159,silver,M.metal,9,true);
      }
      const end=crew.at(0,0,0,s*PI/2);
      end.box(0,1.857,1.016,1.21,.34,.06,glass,M.glass);
      for(let j=0;j<4;j++)end.box(0,.849+j*.124,1.593,.88,.059,.077,iron,M.metal);
      for(const x of [-.61,.61])end.box(x,1.28,1.607,.203,.149,.106,milk,M.light);
    }
    crew.box(0,.464,0,3.54,.18,1.864,iron,M.metal);
    crew.box(0,2.126,0,2.156,.116,1.522,silver,M.metal);
    oval(crew,0,2.306,0,.159,.178,.152,orange,M.light);
    adult(crew.at(-1.92,0,.472,1.16),1.79,orange);
    fence(deck.at(-13.71,0,4.23),7.02,6,white);
    deck.ladder(.268,20.573,-3,.054);
    for(const x of [-4.18,4.26])deck.box(x,.078,18.651,3.08,.129,.37,gold,M.paint);
    // Rubber fenders hang across the joints in the seaward wall.
    // Use the actual twenty-sided quay, not its circumcircle.
    for(const i of [-4,-3,-2,-1,1,2,3,4]){
      const a=i*PI/10,s=sin(a),c=cos(a);
      const f=deck.at(20.76*s,0,20.22*c,a);
      f.box(0,.108,-.49,1.45,.212,.789,iron,M.metal);
      for(const sign of both){
        f.at(sign*.411,.14,-.46).turn([[0,.19,iron],[.378,.167,steel],[.486,.244,gold]],7,M.metal);
        beam(f,[sign*.419,.23,-.243],[sign*.457,-.938,.338],.059,tar,M.fabric);
      }
      const tire=(r,z)=>ring(14,t=>[r*cos(t),r*sin(t)-1.29,.34+z,tint(dark,1+.18*sin(t))]);
      f.skin([tire(.36,-.137),tire(.59,-.183),tire(.719,-.092),tire(.728,.122),
        tire(.619,.211),tire(.39,.17),tire(.358,-.137)],M.matte);
    }
  }

  // The Andes meet the channel in dark ledges. Each outcrop uses
  // its own inclined bedding planes and a quieter cap for the trees.
  function ledges(m,q,world,w,d,h,frost=false){
    const n=w>14?43:27,t=q(0,TAU);
    const points=ring(n,a=>{
      const r=q(.921,.971)+.033*sin(t+5*a);
      return [w*r*cos(a),d*r*sin(a),q(-.09,.071),q(.71,1.19)];
    });
    const row=(f,y,c,gain=1)=>points.map(([x,z,r,u])=>[x*(f+.154*r*gain),y+h*r*gain,z*f,tint(c,u)]);
    const foot=row(1,.011,0x363739),top=row(.819,h,frost?0xc2c5bd:moss,0);
    m.skin([row(.946,-3.34,0x31343c),foot,row(.984,h*.36,0x726454),
      row(.924,h*.468,0x927c6a),row(.96,h*.507,0x544d42),row(.897,h*.89,0x797267),
      row(.913,h*.918,0x8c8672),top],rubble,false);
    m.cap(top,[0,h,0,frost?0xd4d8c8:moss],frost?M.snow:turf);
    for(let i=0;i<n;i+=2){
      const [x,,z]=foot[i],r=q(.37,.95);
      const c=m.at(.931*x,-.128,.946*z,q(-1.29,1.7));
      world.circle(m.at(x*.817,0,z*.812),d*.286);
      c.turn([[-2.31,r,0x474843],[.49,r,0x544e41],
        [h*q(.33,.56)+.239,r*.743,0x7f7262,.156],[h*.694+.34,r*.481,0xa59987,.21]],5,rubble,false);
    }
    return m.at(0,h,0);
  }

  function boulder(m,q,w,h,d,frost=false){
    const p=ring(9,a=>[cos(a)*w*q(.78,1.12),sin(a)*d*q(.81,1.14),q(-.07,.064),q(.69,1.17)]);
    const row=(u,v,c)=>p.map(([x,z,y,l])=>[x*v+u*w*.16,h*(u+y),z*v,tint(c,l)]);
    const top=row(1,.408,frost?0xdef0e9:0x99937a);
    m.skin([row(-.23,.85,0x464743),row(.177,1,0x655f59),row(.75,.768,0x7b756c),top],rubble,false);
    m.cap(top,[.178*w,h,0,frost?white:0xb1a083],frost?M.snow:rubble);
  }

  function windTree(m,q,h,c){
    // Twisted knees and sparse windward spurs support a one-sided
    // flag crown. The twigs reach out beyond its leeward rim.
    const p=(u,v,t)=>[u*h,v*h,t*h];
    const branch=(a,b,r,w)=>m.rod(a,b,h*r,h*w,0x554331,M.wood,5);
    const a=p(-.051,.34,.024),b=p(.094,.51,-.059),d=p(.139,.772,-.034);
    branch(p(0,-.03,0),a,.062,.047);
    branch(a,b,.048,.036);
    branch(b,d,.036,.023);
    for(let j=0;j<6;j++){
      const u=q(.36,.697),v=.492+j*.078,z=q(-.191,.191);
      const base=j<2?a:j<4?b:d,joint=p(.22,v-.031,z*.73),end=p(u,v+.071,z);
      branch(base,joint,.021,.015);
      branch(joint,end,.017,.007);
      branch(joint,p(.113,v+.074,z+.023),.012,.003);
      const color=tint(c,q(.82,1.17)),width=h*q(.239,.33),thick=h*q(.067,.119);
      const x=u*.692*h,y=(v+.061)*h;
      const row=(f,g,l)=>ring(7,t=>[x+width*f*cos(t),y+g*thick+.041*h*cos(t),
        h*z+width*f*.514*sin(t),tint(color,l+.06*sin(t))]);
      const rows=[row(.417,-1,.59),row(.933,-.32,.81),row(1,.26,1.04),row(.649,.887,1.13)];
      m.skin(rows,50);
      m.cap(rows.at(-1),[x,y+thick,h*z,color],50);
      m.cap(rows[0],[x,y-thick*1.094,h*z,color],50,true);
      for(let k=0;k<4;k++){
        const r=q(.42,.694)*width;
        const t=k*3.688;
        const u=x+r*cos(t),v=y+q(-.47,.84)*thick,w=h*z+r*.719*sin(t);
        const tip=[u+.67*r,v+.26*thick,w];
        m.tri([u-.296*r,v,w-.38*r],tip,[u,v+.49*thick,w+.26*r],color,50);
        m.tri([u-.216*r,v-.29*thick,w+.31*r],tip,[u+.21*r,v+.66*thick,w],tint(color,1.22),50);
      }
    }
  }

  function shoreline(m,q,i,world){
    const [h,d,bow]=[[2.16,8.51,.157],[3.47,9.81,-.29],[1.41,8.76,-.28],
      [2.91,8.83,.127],[2.11,9.44,-.38]][i];
    const g=ledges(m.at(0,0,-1.27,bow),q,world,12.85,d,h);
    const tree=(x,z,a,l,c)=>windTree(g.at(x,0,z,a),q,l,c);
    if(i===0){
      tree(-7.63,1.13,.098,10.62,0x718236);
      tree(-4.3,-3,-.17,8.46,0x526132);
      tree(2.42,.84,.218,8.37,0x617c44);
      boulder(g.at(2,0,-2.14),q,3.49,6.12,3.18);
      const flight=world.move(m,t=>[0,.62*sin(1.35*t),0,.41*t]);
      for(let j=0;j<4;j++){
        const b=flight.at(0,0,0,j*.411);
        albatross(b.at(9.71,13.29+.79*j,0,PI),1.08);
      }
    }else if(i===1){
      // A low keeper's cottage with the light of San Isidro above it.
      tree(-6.19,-1.86,.34,7.63,0x667936);
      const home=g.at(.34,0,.12,-.17);
      home.box(0,2.16,0,9.14,4.413,6.71,white,brick);
      k.shore.hip(home,0,4.31,0,9.7,7.38,2.47,2.77,red,M.metal);
      for(const x of [-3.38,-1.72,1.72,3.38])windowBay(home,x,2.41,3.373,1.23,1.88,red,glass);
      ledge(home,0,1.42,3.387,1.72,2.86,.104,0x483a37,M.wood);
      for(const s of both){
        const side=home.at(0,0,0,s*PI/2);
        for(const x of [-2.16,0,2.16])windowBay(side,x,2.31,4.589,1.26,1.87,red,glass);
      }
      const light=home.at(2.62,0,-.51);
      light.turn([[3.09,2.04,white],[8.93,1.67,milk],[9.37,1.78,white],
        [9.56,2.28,iron],[9.87,2.28,white],[10.13,1.33,red],[12.52,1.32,red],
        [12.73,1.59,red],[13.46,.65,0xa62b1d],[14.13,.08,steel]],12,M.metal,false);
      for(let j=0;j<12;j++){
        const f=light.at(0,0,0,j*PI/6);
        face(f,0,11.47,1.323,.582,1.45,0xffda86,M.light);
        post(f,0,2.12,9.86,11.01,.058,iron);
        beam(f,[0,10.99,2.12],[1.06,10.99,1.836],.065,iron);
      }
      fence(g.at(0,0,4.96),12.71,9,white);
      adult(g.at(1.63,0,3.92),1.71,red);
    }else if(i===2){
      tree(-7.41,-.713,.227,9.2,0x788249);
      tree(1.81,-1.19,.016,8.48,0x6a8639);
      const jetty=m.at(0,0,6.42);
      for(let i=0;i<6;i++)for(const s of both){
        const x=s*2.31,z=i*1.29-2.73;
        const l=i<4?2.36:1.946;
        post(jetty,x,z,-3.06,l,.272,tar,M.wood,7);
        post(jetty,x,z,l-.36,l,.286,silver);
        if(i<3)beam(jetty,[x,.04,z],[x,1.77,z+1.29],.11,wood,M.wood);
        if(i<4)beam(jetty,[x,1.71,z],[0,1.71,z],.176,wood,M.wood,4);
        const bird=jetty.at(x,l,z,.79*s);
        oval(bird,0,.283,0,.187,.391,.274,iron,M.matte,5);
        oval(bird,0,.621,.179,.137,.157,.16,dark,M.matte,5);
        bird.rod([0,.631,.329],[0,.57,.53],.047,.019,gold,M.matte,4);
      }
      jetty.box(0,1.821,-.86,5.19,.215,4.73,wood,M.wood);
      boulder(g.at(4,0,2.23),q,2.58,2.08,1.88);
    }else if(i===3){
      tree(-7.31,.417,-.19,9.12,0x556b32);
      tree(-2.39,-3.13,.39,6.73,0x738a44);
      const shelter=g.at(4.31,0,-.362,.22);
      shelter.box(0,2.2,0,5.16,4.51,5.77,0xcc4d29,M.metal);
      k.shore.hip(shelter,0,4.41,0,5.86,6.19,2.15,.18,steel,M.metal);
      for(const s of both)windowBay(shelter,1.36*s,2.7,2.898,1.93,1.87,milk,glass);
      windsock(g.at(.41,0,.72),10.57,world,2.14);
      fence(g.at(3.91,0,4.04),8.09,7,white);
      adult(g.at(1.49,0,2.81),1.77,gold);
    }else{
      tree(-5.84,1.76,.07,10.11,0x858338);
      tree(3.06,.87,-.329,6.61,0x967c36);
      for(const j of [-2,-1,0,1,2])boulder(g.at(j*3.12,0,-2.68),q,3.67,9.19-2.64*abs(j),2.94,true);
      const perch=g.at(-1.37,.21,4.67);
      for(let j=0;j<4;j++){
        const b=perch.at(2.86*j-2.76,-.216,-abs(j-1)*.39,.18*j);
        boulder(b,q,1.39,1.61,1.77);
        albatross(b.at(0,1.729,0),.809);
      }
    }
    for(let j=0;j<6;j++){
      const a=j*PI/5;
      boulder(g.at(8.76*cos(a),0,4.78*sin(a)),q,q(.64,1.74),q(.83,2.1),q(.648,1.51));
    }
  }
  atlas.add("arenas",{main:apron,shore:shoreline,barrier:aircraftBuoy,emblem:crest,
    view:{distance:57,x:.69}});

  // Magellanic penguins have a double black breast band. The colour
  // boundaries follow the bulge of the belly, including its side stripe.
  function penguin(m,r,mode,world=null){
    const show=mode===2,n=show?16:9;
    const sections=[[.053,.218,-.044,1.19],[.179,.341,-.032,1.21],[.424,.371,0,1.27],
      [.768,.367,.053,1.231],[.958,.347,.089,1.143],[1.13,.296,.107,1.174],
      [1.224,.286,.123,1.123],[1.326,.259,.126,1.159]];
    const stripes=sections.map(([y,w,z,d],j)=>ring(n,a=>{
      const v=sin(a),side=cos(a);
      const c=v<-.039?0x152939:v<.273?dark:j===4||j===6?0x1d2c38:milk;
      return [r*w*side,r*y,r*(z+w*d*v),tint(c,.87+.197*v)];
    }));
    m.skin(stripes,M.matte);
    for(const s of both){
      const offset=mode===1?.146:mode===2?.458:0;
      const flipper=m.at(r*s*.299,r*.759,-.022*r,-s*.147);
      flipper.turn([[-.493*r,.032*r,dark,r*s*(.132+offset),-.198*r,1.13],
        [-.285*r,.073*r,iron,r*s*(.147+offset*.83),-.124*r,1.66],
        [.057*r,.078*r,iron,r*s*(.116+offset*.35),.003*r,1.691],
        [.31*r,.072*r,dark,.009*r*s,.071*r,1.29]],show?8:5,M.matte);
      const f=m.at(s*r*.169,.038*r,.148*r,s*.372);
      oval(f,0,0,0,r*.141,r*.057,r*.22,0xbb6b42,M.matte,5);
      if(show)for(const d of [-1,0,1]){
        f.rod([d*.079*r,0,.116*r],[d*.12*r,-r*.006,.251*r],r*.045,r*.012,iron,M.matte,5);
      }
    }
    const neck=m.at(0,1.264*r,.13*r);
    const head=world?world.move(neck,t=>[0,0,0,.49*sin(t*1.117),.166*cos(2*t)]):neck;
    const skull=ring(n,a=>[.276*r*cos(a),.011*r,.314*r*sin(a),dark]);
    const brow=(y,w,h,c)=>ring(n,a=>[w*r*cos(a),r*(y+.047*sin(a)),h*r*sin(a),c]);
    const top=brow(.511,.131,.169,dark);
    head.skin([skull,brow(.168,.295,.319,dark),brow(.324,.288,.279,white),
      brow(.381,.252,.237,milk),brow(.423,.211,.211,dark),top],M.matte);
    head.cap(top,[0,.54*r,0,dark],M.matte);
    for(const s of both){
      oval(head,.201*r*s,.268*r,.212*r,r*.054,r*.052,r*.044,0x151623,M.matte,5);
      if(show)oval(head,.212*r*s,.273*r,.25*r,.016*r,.016*r,.015*r,white,M.light,5);
    }
    head.rod([0,.239*r,.24*r],[0,.176*r,.544*r],.104*r,.033*r,0x664335,M.matte,7,true);
    head.rod([0,.18*r,.273*r],[0,.173*r,.501*r],.067*r,.023*r,orange,M.matte,6,true);
  }
  function penguinMark(m){
    m.turn([[.01,3.83,glass],[.332,4.23,blue],[.893,3.76,sky],[1.15,3.18,white]],11,M.ice,false);
    penguin(m.at(0,1.17,0,.121),4.37,2);
  }

  // Solid arrowheads have a distinct tail, bevelled shoulder, face,
  // and a return around the edges so the signs read from both banks.
  function arrow(m,w,h,d,c,sign){
    const p=(u,v,s)=>[sign*u*w,h*v,s*d*.5];
    const contour=[[-.5,-.5],[.37,-.5],[.37,-.83],[.64,0],[.37,.83],[.37,.5],[-.5,.5]];
    for(let i=0;i<contour.length;i++){
      const a=contour[i],b=contour[(i+1)%contour.length];
      m.quad(p(...a,-1),p(...b,-1),p(...b,1),p(...a,1),tint(c,.689),M.wood);
    }
    for(const s of both){
      m.quad(p(-.5,-.5,s),p(.37,-.5,s),p(.37,.5,s),p(-.5,.5,s),c,M.paint);
      m.tri(p(.37,-.83,s),p(.64,0,s),p(.37,.83,s),c,M.paint);
      for(const x of [-.116,.116]){
        m.rod(p(x,-.307,s),[sign*x*w,-.307*h,s*(d*.5+.034)],.051,.045,iron,M.metal,5,true);
      }
    }
  }
  function arrows(m){
    m.turn([[.022,1.92,ocean],[.59,2.13,red],[.987,1.244,silver],[1.239,.399,iron],
      [9.28,.315,wood],[9.53,.433,orange],[9.823,.319,milk]],10,M.metal,false);
    for(let j=0;j<4;j++){
      const s=j%2?1:-1;
      const f=m.at(0,2.073+j*1.91,0,s*.377).at(0,0,.509);
      arrow(f,7.36,1.11,.531,[red,gold,blue,orange][j],s);
      for(const x of [-2,-1,0,1])f.box(x*.82*s,.049,.294,.468,.206,.061,milk,M.paint);
    }
    oval(m,0,9.92,0,.412,.419,.43,red,M.light,7);
  }

  function signage(m){
    m.turn([[-.06,1.43,steel],[.721,1.38,dark],[.951,1.11,red],[1.34,.604,silver],
      [20.11,.456,steel],[20.56,.566,gold],[20.81,.352,dark]],12,M.metal);
    const names=["BEAGLE","USHUAIA","ANTÁRTIDA","POLO SUR","LAPATAIA","MARTILLO"];
    const colors=[ocean,red,blue,orange,0x06898a,0xffbb29];
    for(let j=0;j<6;j++){
      const s=j%2?-1:1;
      const g=m.at(0,4.82+j*2.7,0,s*(.156+.035*j));
      g.box(0,0,.016,.944,1.143,1.16,iron,M.metal);
      const a=g.at(-s*.312,0,.68);
      arrow(a,12.92,1.917,.399,colors[j],s);
      relief(a.at(-s*.784,-.526,.211),names[j],1.061,j===5?dark:milk,M.paint,1.027);
      const f=g.at(0,0,-.674,PI);
      arrow(f,12.92,1.917,.394,colors[j],-s);
      relief(f.at(s*.788,-.516,.208),names[j],1.046,j===5?dark:milk,M.paint,1.03);
    }
    oval(m,0,21.04,0,.491,.479,.497,red,M.light,8);
  }

  function weatherDish(m,world){
    m.turn([[-.11,1.836,steel],[.231,1.835,iron],[.792,.834,milk],[2.133,.549,white],
      [2.623,1.217,red],[3.23,.861,steel]],12,M.metal);
    const drive=world.move(m.at(0,3.34,0),t=>[0,0,0,.861*sin(.701*t),-.47+.109*cos(.46*t)]);
    const profile=(r,z,c)=>ring(24,a=>[r*cos(a),-r*sin(a),z,c]);
    const inside=[[3.63,1.56,sky],[3.46,1.257,white],[2.678,.812,white],[1.73,.436,milk],
      [.683,.092,milk],[.192,0,silver]];
    drive.skin([profile(.351,-.431,iron),profile(1.43,-.048,steel),profile(2.84,.679,sky),
      profile(3.64,1.337,blue),...inside.map(row=>profile(...row))],M.metal);
    for(let i=0;i<12;i++){
      const arm=drive.at(0,0,0);
      const a=i*PI/6;
      const point=(r,z)=>[r*cos(a),r*sin(a),z];
      beam(arm,point(.33,-.491),point(1.431,-.079),.054,iron);
      beam(arm,point(1.428,-.09),point(3.613,1.335),.066,steel);
      if(!(i%4))beam(arm,point(3.43,1.407),[0,0,3.01],.063,steel);
    }
    drive.rod([0,0,-.556],[0,0,3.11],.166,.089,iron,M.metal,9,true);
    drive.rod([0,0,2.894],[0,0,3.46],.294,.211,red,M.metal,9,true);
  }
  function anemometer(m,world){
    const top=7.65;
    for(let j=0;j<3;j++){
      const f=m.at(0,0,0,j*TAU/3);
      post(f,0,.517,-.14,top,.078,red);
      for(let i=0;i<8;i++){
        const a=i*.949;
        beam(f,[0,a,.517],[.448,a+.956,-.259],.049,silver);
        beam(f,[.448,a,-.259],[0,a+.956,.517],.049,white);
      }
    }
    m.turn([[top-.19,.683,steel],[top+.24,.593,white],[top+.41,.149,red],[top+1.36,.129,iron]],9,M.metal);
    const head=world.move(m.at(0,top+1.41,0),t=>[0,0,0,3.13*t]);
    for(let i=0;i<3;i++){
      const a=head.at(0,0,0,i*TAU/3);
      beam(a,[0,0,0],[1.49,0,0],.061,steel);
      const bowl=(r,z,c)=>ring(8,t=>[1.53+r*cos(t),r*sin(t),z,c]);
      a.skin([bowl(.14,-.38,red),bowl(.379,-.19,orange),bowl(.48,.149,milk),
        bowl(.418,.189,milk),bowl(.351,-.089,0x872d25),bowl(.132,-.279,iron)],M.metal);
    }
  }

  function shelter(m,w,d,h,c,door=true){
    // Weather-tight modules have insulated corners, drips over the
    // windows and a shallow pitch on the overhanging snow cap.
    m.box(0,h/2,0,w,h,d,c,M.metal);
    for(let i=0;i<4;i++){
      const f=m.at(0,0,0,i*PI/2),span=i%2?d:w,z=i%2?w*.5:d*.5;
      const count=Math.floor(span/.497);
      for(let j=0;j<count;j++){
        const x=span*((j+.5)/count-.5);
        face(f,x,h/2,z+.012,.036,h,tint(c,.653),M.metal);
      }
      f.box(0,.387,z,.99*span,.328,.149,silver,M.metal);
      f.box(0,h-.551,z,span*.999,.194,.179,milk,M.metal);
      for(const s of both)f.box(s*(span/2-.133),h/2,z,.24,h,.221,white,M.metal);
      const windows=i%2?2:3;
      for(let j=0;j<windows;j++){
        const x=span*((j+.5)/windows-.5),y=h*.536;
        if(!i&&door&&j===1){
          ledge(f,x,1.449,z+.031,1.91,2.913,.119,white,M.metal);
          ledge(f,x,1.367,z+.164,1.669,2.739,.113,ocean,M.metal);
          face(f,x,1.993,z+.286,1.24,.878,sky,M.glass);
          f.box(.617,1.184,z+.34,.098,.547,.173,gold,M.metal);
          continue;
        }
        const b=span/windows*.655;
        ledge(f,x,y,z+.03,b,1.96,.167,white,M.metal);
        face(f,x,y,z+.209,b-.22,1.73,glass,51);
        face(f,x,y,z+.237,.103,1.768,iron,M.metal);
        face(f,x,y+.48,z+.243,b,.079,silver,M.metal);
        ledge(f,x,y+1.04,z+.044,b+.28,.166,.39,iron,M.metal);
      }
    }
    m.box(0,h,0,w+.627,.279,d+.57,silver,M.metal);
    m.box(0,h+.179,0,w+.76,.163,d+.699,white,M.snow);
    k.shore.hip(m,0,h+.24,0,w+.741,d+.664,.53,.73,0xecf6ee,M.snow);
  }

  function station(m,q,world){
    const base=ledges(m.at(0,0,-1.97,-.051),q,world,20.06,15.77,3.59,true);
    const deck=base.at(0,4.18,-.642);
    for(let j=-3;j<=3;j++)for(const s of both){
      const x=j*4.12,z=s*3.337;
      post(base,x,z,-1.17,4.19,.259,iron);
      post(base,x,z,-1.24,.557,.39,steel);
      beam(base,[x,.28,z],[x,3.924,-z],.139,red);
      if(j!==3)beam(base,[x,.29,z],[x+4.12,3.83,z],.142,white);
    }
    for(const s of both)deck.box(0,-.446,s*3.321,27.32,.68,.424,iron,M.metal);
    deck.box(0,-.174,0,28.27,.349,9.71,steel,M.metal);
    deck.box(0,-.137,0,28.49,.129,9.923,gold,M.paint);
    for(const s of both){
      const wing=deck.at(s*9.39,0,-.662);
      shelter(wing,8.94,6.73,5.63,s===1?orange:red);
      if(s===1)anemometer(wing.at(.693,6.31,-.621),world);
      else weatherDish(wing.at(-.371,6.27,-.389),world);
      const link=deck.at(s*4.97,0,-.742);
      link.box(0,2.044,0,2.58,4.117,4.796,ocean,M.metal);
      for(let j=0;j<7;j++)link.box(j*.316-.948,2.054,0,.088,4.235,4.945,silver,M.metal);
      fence(deck.at(s*14.09,0,3.62,PI/2),2.26,3);
      fence(deck.at(s*7.82,0,4.824),12.54,10);
      adult(deck.at(s*10.17,0,3.618,s*.52),1.81,s===1?blue:gold);
      adult(deck.at(s*7.91,0,3.752,-s*.55),1.71,s===1?red:orange);
      const ladder=deck.at(14.448*s,0,-.514,s*PI/2);
      ladder.ladder(0,-.362,0,5.984,gold);
    }
    const hub=deck.at(0,0,-.347);
    shelter(hub,8.36,6.739,6.75,blue);
    hub.box(0,5.387,3.779,10.36,2.38,.583,0x0d334b,M.metal);
    relief(hub.at(.16,4.643,4.085),"USHUAIA",1.529,milk,M.paint,.922);
    hub.box(0,6.628,3.786,10.63,.163,.691,gold,M.paint);
    signage(hub.at(0,7.34,-.143,.087));
    const stair=base.at(0,0,4.082);
    steps(stair,4.17,18,3.197,silver);
    const pylon=base.at(15.29,0,-1.583);
    flag(pylon,11.347,3.87,[0x72bce9,milk,0x72bce9]);
    const sun=pylon.at(1.928,10.16,0);
    for(const s of both)sun.rod([0,0,0],[0,0,s*.043],.228,.229,gold,M.flag,14,true);
    for(const s of both){
      for(let j=0;j<6;j++){
        const x=s*(4.224+j*1.611),z=5.81-.511*j;
        boulder(base.at(x,0,z),q,q(1.26,1.86),q(1.04,2.127),q(.95,1.82),true);
      }
    }
    const b=m.at(0,0,10.5);
    for(const s of both)for(const z of [-2.661,0,3.311,5.02]){
      post(b,s*1.429,z,-3.15,2.841,.18,tar,M.wood);
      post(b,s*1.429,z,2.662,2.924,.217,red);
    }
    b.box(0,2.106,1.38,3.19,.31,8.18,wood,M.wood);
    steps(b.at(0,2.253,-2.631),1.361,6,2.979,wood,red);
    b.ladder(0,5.53,-1.006,2.238);
    const boat=world.move(m.at(-6.619,0,15.1,-.988),t=>[.118*sin(t),.046*sin(t*1.94),
      .231*sin(.448*t),.072*cos(t*.516),.033*sin(t*1.178),0],{length:7.738,beam:2.86,draft:.383});
    const section=(y,w,d,c)=>ring(20,a=>[w*cos(a)*(1-.297*sin(a)),y+.43*sin(a)**4,d*sin(a),c]);
    const deckLine=section(.563,1.041,3.439,steel);
    boat.skin([section(-.849,.726,2.681,dark),section(.118,1.193,3.616,iron),
      section(.284,1.431,3.713,orange),section(.579,1.513,3.84,red),
      section(.746,1.449,3.814,orange),section(.868,1.29,3.728,milk),deckLine],M.paint);
    boat.cap(deckLine,[0,.55,0,steel],M.metal);
    boat.box(0,.923,-3.659,.611,.913,.66,iron,M.metal);
    boat.box(0,1.02,-.381,1.34,.882,1.04,silver,M.metal);
    boat.box(0,1.667,.011,1.23,.571,.093,glass,M.glass);
    adult(boat.at(-.337,.558,-1.49),1.731,orange);
    for(let j=0;j<3;j++)penguin(base.at(4.21+j*1.62,0,8.77-j*.746,j*.731),1.234,j%2,j?null:world);
  }

  function beacon(m){
    // Red-white-red masonry shaft of Les Éclaireurs. Small insets
    // spiral up to the iron balcony below its black lantern.
    m.turn([[-.31,2.52,0x6d5f57],[.31,2.51,0xc0ad8e],[.54,2.19,red],
      [3.84,1.97,red],[3.86,1.976,milk],[6.926,1.782,white],
      [6.945,1.798,red],[10.23,1.607,red],[10.51,1.828,0xbb2f22],
      [10.61,2.074,iron],[10.791,2.072,dark]],16,brick);
    arch(m,0,.291,2.118,1.166,2.601,milk,dark,.228,.151,8);
    for(let i=0;i<5;i++){
      const side=m.at(0,0,0,i*1.41),y=3.14+i*1.349,z=2.236-y*.061;
      ledge(side,0,y,z-.076,.789,1.14,.136,iron,M.metal);
      face(side,0,y,z+.065,.565,.789,glass,51);
      face(side,0,y,z+.077,.066,.813,sky);
      face(side,0,y,z+.083,.618,.061,sky);
    }
    const lamp=m.at(0,10.743,0);
    lamp.turn([[0,1.22,dark],[.599,1.21,iron],[.714,1.161,silver],[2.149,1.171,dark],
      [2.192,1.499,dark],[2.471,1.234,iron],[3.019,.531,dark],[3.189,.109,dark]],12,M.metal);
    post(lamp,0,0,3.051,3.794,.058,iron);
    for(let i=0;i<12;i++){
      const f=lamp.at(0,0,0,i*TAU/12);
      post(f,0,2.019,0,1.064,.051,iron,M.metal,4);
      for(const h of [.448,1.028])beam(f,[0,h,2.019],[1.009,h,1.748],.049,iron);
      post(f,0,1.221,.567,2.262,.048,iron);
      face(f,0,1.422,1.157,.517,1.231,0xffe175,M.light);
    }
  }

  function postOffice(m,world){
    for(const s of both)for(const z of [-2.661,.49,3.181]){
      post(m,s*3.579,z,-4.35,.043,.194,tar,M.wood);
      beam(m,[s*3.579,-3.581,z],[0,-.091,z],.117,wood,M.wood);
    }
    m.box(0,-.143,0,7.995,.287,7.657,wood,M.wood);
    const cabin=m.at(0,0,-.991);
    cabin.box(0,1.848,0,5.86,3.698,4.611,0x205847,M.wood);
    k.shore.hip(cabin,0,3.68,0,6.481,5.19,1.815,.26,0xb03d28,M.metal);
    for(const s of both){
      windowBay(cabin,s*1.821,1.59,2.321,1.26,1.43,milk,glass);
      windowBay(cabin.at(0,0,0,s*PI/2),0,1.67,2.954,1.93,1.53,milk,glass);
      fence(m.at(3.887*s,0,0,PI/2),7.46,6,milk);
    }
    cabin.box(0,3.062,2.468,5.287,.926,.193,milk,M.paint);
    relief(cabin.at(.041,2.779,2.571),"CORREO",.587,0x37302c,M.paint,1.106);
    ledge(cabin,0,1.189,2.334,1.421,2.426,.162,red,M.wood);
    ledge(cabin,0,1.57,2.512,.894,.611,.032,glass,M.glass);
    const box=m.at(-2.39,0,2.237);
    box.turn([[0,.436,iron],[.16,.362,red],[1.368,.379,red],[1.479,.428,red],[1.651,.208,gold]],9,M.metal);
    face(box,0,1.249,.397,.524,.096,dark,M.matte);
    adult(m.at(1.46,0,2.63),1.79,gold);
    const gull=world.move(m,t=>[0,.591*sin(1.31*t),0,.41*t]);
    albatross(gull.at(7.21,8.52,0,PI),.826);
  }

  function colonies(m,q,i,world){
    const [w,d,h,z,a]=[[12.59,9.43,3.18,-.21,.098],[13.17,8.85,1.31,-.87,-.264],
      [12.42,8.73,2.18,-1.69,.06],[12.35,9.46,2.79,-.67,-.184],
      [12.783,8.116,1.379,-1.143,.211]][i];
    const g=ledges(m.at(0,0,z,a),q,world,w,d,h,i===0||i===3);
    const bird=(x,z,r,a,watch=false)=>penguin(g.at(x,.011,z,a),r,1,watch?world:null);
    if(i===0){
      beacon(g.at(-1.26,0,-1.143,.131));
      boulder(g.at(4,0,-.19),q,3.371,3.69,2.161,true);
      bird(-4.121,2.47,1.55,-.371,true);
      bird(1.321,3.813,1.81,-.674);
      bird(3.381,3.644,1.36,-1.107);
      bird(5.773,2.446,1.41,.379);
    }else if(i===1){
      // A family group at the shingle beach. The swimmer follows a
      // closed vertical loop, pointing up at breach and down at entry.
      boulder(g.at(-4,0,-2.61),q,4.124,4.851,2.785);
      for(let j=0;j<7;j++){
        const x=(j-3)*2.115,v=1.653*q(.724,1.144);
        bird(x,2.748+sin(j*3.79)*1.664,v,q(-1.061,1.521),j===3);
      }
      const swimmer=world.move(m.at(.37,0,10.18,PI/2),t=>{
        const f=t*1.24;
        return [0,-1.22-1.583*cos(f),2.33*sin(f),0,Math.atan2(2.33*cos(f),1.583*sin(f))];
      });
      penguin(swimmer,1.16,0);
    }else if(i===2){
      windTree(g.at(-6.377,0,-.92,.17),q,9.63,0x69763c);
      postOffice(m.at(3.49,3.637,5.89,.116),world);
      bird(-3.961,2.318,1.728,.683);
      bird(-6.467,2.947,1.539,-1.043);
      bird(-1.936,3.817,1.191,-.838);
    }else if(i===3){
      boulder(g.at(.925,0,-1.739),q,5.66,11.58,4.72,true);
      boulder(g.at(-4.72,0,-.966),q,3.932,7.138,3.327,true);
      boulder(g.at(5.111,0,-1.59),q,3.776,6.412,3.951,true);
      const line=g.at(-7.431,0,1.287);
      post(line,0,0,-.296,7.68,.183,steel);
      line.turn([[6.619,.571,red],[7.051,.613,milk],[7.391,.619,red],[7.718,.235,iron]],8,M.metal);
      for(let j=0;j<5;j++)bird(2.182*(j-2),4.057+.92*sin(j),j===2?1:1.55,.873-.319*j,j===4);
    }else{
      const blind=g.at(-2.178,0,-1.382,.41);
      for(const s of both)for(const t of both){
        post(blind,s*3.443,t*2.013,-.71,4.152,.174,wood,M.wood);
        beam(blind,[s*3.443,0,t*2.031],[s*3.443,3.991,-t*2.031],.153,wood,M.wood);
      }
      blind.box(0,4.171,0,7.632,.354,4.723,tar,M.wood);
      shelter(blind.at(0,4.341,-.541),6.713,3.664,3.66,0xc0702b,false);
      fence(blind.at(0,4.336,2.171),7.511,5,milk);
      steps(blind.at(4.661,0,-1.963),4.342,16,1.851,wood,milk);
      bird(-6.113,3.111,1.554,-.738);
      bird(-3.284,3.741,1.675,.172);
      bird(-1.169,4.173,1.588,1.127);
      bird(4.761,3.896,1.366,-1.384,true);
    }
    for(let j=0;j<6;j++){
      const t=PI*j/5;
      boulder(g.at(8.765*cos(t),0,-5.51*sin(t)),q,1.964,1.246+q(.25,2.26),1.748,i%2===0);
    }
  }
  atlas.add("ushuaia",{main:station,shore:colonies,barrier:arrows,emblem:penguinMark,
    view:{distance:74,x:-1}});
})();
