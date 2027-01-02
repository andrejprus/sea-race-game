"use strict";

(()=>{
  const {scene,shore,sea,sky,bed,hero,companion,TAU,M,C,PI,sin,cos,min,max,atan2,
    ease,clamp,tint,mix,both,pulse,show,curve,splash,plume,jet,
    wings,pine,sash,gable,blade,spill,flightBody,crest,adobe,rosette,facets,lantern,flock,swan}=SeaRace.sceneryKit.vignettes;

  // T16 · 07. A branch drops into a driven wheel. The stop pawl holds it
  // until the next lap, while a plume continues to pass the stuck paddles.
  function timberWheel(m,r,depth,hue,metal=false) {
    const n=m.n(18,14,10),spokes=m.mid?10:6;
    const mat=metal?M.metal:M.wood;
    for(const s of both) {
      const wall=m.at(0,0,s*.49*depth);
      wall.ring(0,0,0,.81*r,.81*r,.071*r,hue,mat);
      for(let j=0;j<spokes;j++){
        const a=TAU*j/spokes;
        const x=.93*r*cos(a),y=.93*r*sin(a);
        wall.line([0,0,0],[x,y,0],.039*r,hue,mat,.029*r);
        if(m.mid)wall.line([x*.81,y*.81,0],[x*.81,y*.81,.067*r*s],.054*r,C.steel);
      }
    }
    m.line([0,0,-.71*depth],[0,0,.71*depth],.189*r,C.iron);
    const point=(i,d,s,offset)=>[r*d*cos(i*TAU/n+offset),r*d*sin(i*TAU/n+offset),depth*.47*s];
    for(let i=0;i<n;i++){
      const c=i%3?hue:tint(hue,.76);
      m.quad(point(i,.697,-1,-.116),point(i,.697,1,-.116),point(i,1,1,0),point(i,1,-1,0),c,mat);
      m.line(point(i,.97,-1,0),point(i,.97,1,0),.026*r,C.cane,mat);
    }
  }
  scene("pine","jam",sea(21.3,24.3),m=>{
    m.box(0,6.11,-5.84,27.39,17.33,9.33,C.cedar,M.wood);
    gable(m.at(0,14.61,-5.77),29.31,10.36,5.61,C.terra,C.pine);
    for(const s of both) {
      const f=m.at(11.13*s,0,-.97);
      sash(f.at(0,10.63,0),2.87,3.83,null,C.cane);
      f.line([0,3.71,.71],[0,-1.34,8.97],.76,C.oak,M.wood);
    }
    m.line([0,7.63,-1.91],[0,7.63,5.91],.61,C.steel);
    const wheel=m.at(0,7.63,1.51).act((p,w,r)=>{
      const u=min(p,.339),hit=max(0,p-.339);
      return [0,0,0,0,0,-(r?6.19:12.41)*u+.146*sin(58*hit)*Math.exp(-16.1*hit)];
    });
    timberWheel(wheel,8.39,4.21,C.oak);
    m.box(7.46,14.41,1.47,7.43,1.06,5.43,C.slate,M.metal);
    const branch=m.at(7.17,15.53,1.54).act(p=>{
      const u=clamp((p-.11)/.229);
      return [-2.46*u,-2.61*u*u,.42*u,.11*u,.21*u,1.16*u];
    });
    branch.line([-3.77,0,0],[3.77,0,0],.56,C.cedar,M.wood,.39);
    branch.line([-.57,0,0],[-2.69,.67,1.27],.24,C.oak,M.wood,.071);
    for(const s of both)branch.line([3.69*s,0,0],[3.84*s,0,0],s<0?.46:.31,C.sand,M.wood);
    const wash=m.at(11.23,9.74,2.77).act(p=>[0,0,0,0,0,0,.19+.81*ease(p,.31,.459)]);
    spill(wash,4.36,11.21,6.78);
    splash(m.at(7.81,0,8.83),.364,7.11,4.71,.806);
  });

  // The actual log rolls off the main trestle. Attach the breakaway
  // cleat, bark shavings, splash and spatial sound to that same delivery.
  function logPass(raw,w=1) {
    const p=ease(!w&&raw===1?0:raw);
    const u=clamp((p-.24)/.54);
    const z=2+3.63*min(1,p/.24)+7.08*u;
    const y=20.36-20.3*u*u-2.37*max(0,(p-.78)/.22);
    return [28,y,z,0,(z-2)/.82];
  }
  // On the short return circuit the tall trestle hides its falling log
  // until the rider looks through the open side near the finishing line.
  const trestleFinish=t=>t.reverse&&t.difficulty==="rookie";
  scene("pine","log",hero("pine",{path:logPass,aim:13,
    finish:trestleFinish,lead:t=>trestleFinish(t)?197:t.reverse&&t.difficulty==="legend"?102:undefined,
  }),m=>{
    const f=m.act();
    f.line([-6.07,0,0],[-5.97,0,0],.73,C.sand,M.wood);
    for(let i=0;i<m.n(7,5,3);i++){
      const rim=f.at(-4.83+1.31*i,.63*cos(i),.63*sin(i));
      rim.line([0,.14*cos(i),.14*sin(i)],[.98,.17*cos(i),.17*sin(i)],.093,C.cedar,M.wood);
    }
    const cleat=m.at(28,19.41,5.31).act(p=>[0,0,0,0,1.87*ease(p,.183,.309)]);
    cleat.box(0,.54,0,10.39,1.17,.41,C.terra,M.wood);
    for(const s of both)cleat.line([s*4.86,-.11,0],[s*4.86,1.23,0],.113,C.steel);
    const dust=m.at(28,19.41,5.31).act(p=>{
      const u=clamp((ease(p)-.227)/.56);
      return [0,-19.67*u*u,6.71*u,.13*u,0,0,pulse(u,0,1)**.42];
    });
    const q=m.rng(272);
    for(let i=0;i<m.n(34,17,8);i++){
      const x=q(-4.76,4.87),y=q(-1.76,1.89),z=q(-.73,.67);
      dust.tri([x,y,z],[x+.61,y+.03,z+.04],[x-.03,y+.19,z+.16],i%3?C.cane:C.sand,M.wood);
    }
    for(const s of both)splash(m.at(28+s*2.83,0,12.71),.696,4.38,4.23,1);
  });

  // 21. Cable at the old rope works. Quantities are relative to the
  // two fixed sheaves so the mouth of the new sag cannot drift sideways.
  function ropeDrum(m,r,w) {
    m.line([0,0,-.59*w],[0,0,.59*w],.43*r,C.iron);
    m.line([0,0,-.46*w],[0,0,.46*w],.71*r,C.oak,M.wood);
    for(const s of both) {
      m.line([0,0,.44*s*w],[0,0,.51*s*w],r,C.rust);
      m.ring(0,0,.511*s*w,.88*r,.88*r,.044*r,C.cane);
      for(let j=0;j<4;j++){
        const a=PI*j/2;
        m.line([.24*r*cos(a),.24*r*sin(a),.517*w*s],[.77*r*cos(a),.77*r*sin(a),.517*w*s],.076*r,C.steel);
      }
    }
    curve(m,m.n(86,61,24),u=>[.719*r*cos(12*PI*u),.719*r*sin(12*PI*u),w*.81*(u-.5)],
      .066*r,.066*r,C.cane,M.fabric,4);
  }
  scene("cedar","slack",shore(24.6,26.8,{aim:16}),m=>{
    for(const s of both) {
      const f=m.at(13.71*s,0,0);
      f.rock(0,-2.61,-2.13,8.33,6.41,7.71,C.slate);
      f.post(0,0,1.31,22.17,.77,C.cedar,M.wood,.57);
      f.line([0,16.91,0],[4.29*s,2.64,4.76],.47,C.oak,M.wood);
      f.line([0,16.91,0],[4.29*s,2.64,-4.76],.47,C.oak,M.wood);
      f.box(0,18.83,.91,4.36,1.41,3.71,C.iron,M.metal);
      const drum=f.at(0,20.31,2.33).act(p=>[0,0,0,0,0,s*3.13*ease(p,.103,.38)]);
      ropeDrum(drum,1.81,2.03);
      if(f.mid)pine(f.at(-3.43*s,2.87,-6.91),12.71,C.pine);
    }
    const drop=p=>.219+.781*ease(p,.081,.423)+.036*pulse(p,.431,.789);
    const wire=m.at(0,21.64,2.36).act(p=>[0,0,0,0,0,0,1,drop(p),1]);
    for(const side of both) {
      const target=u=>[27.42*(u-.5),-9.16*4*u*(1-u),.48*side];
      curve(wire,m.n(25,17,11),target,.157,.157,C.cane,M.fabric,5);
    }
    const shuttle=m.at(0,21.64,2.36).act((p,w,r)=>{
      const u=ease(p,.113,.44);
      return [0,-9.16*drop(p),0,0,0,(r?.16:.43)*sin(21*p)*w*(1-u*.61)];
    });
    shuttle.box(0,-.17,0,2.43,.68,1.93,C.rust,M.metal);
    for(const s of both)shuttle.line([s*.93,-.31,0],[0,-3.89,0],.083,C.steel);
    shuttle.ring(0,-4.83,0,1.09,1.13,.221,C.iron);
    shuttle.box(0,-6.71,0,4.73,2.67,2.89,C.cedar,M.wood);
    for(const s of both)shuttle.box(1.71*s,-6.71,0,.34,2.81,3.01,C.cane,M.wood);
  });
  scene("cedar","spool",sea(19.3,25.1),m=>{
    m.box(0,7.41,-5.43,29.67,20.81,8.11,0x735445,M.wood);
    for(const s of both) {
      const wall=m.at(s*11.14,0,.36);
      wall.post(0,0,-3.11,19.71,.78,C.cedar,M.wood);
      wall.line([0,17.41,0],[0,0,9.43],.64,C.oak,M.wood);
    }
    m.box(0,18.21,-4.73,31.43,1.29,11.67,C.slate,M.metal);
    const rotor=m.at(0,6.14,1.67).act((p,w,r)=>{
      const u=clamp((p-.163)/.283);
      const turns=.1415*u*u+max(0,p-.446);
      return [0,0,0,0,0,-(r?6.81:17.61)*turns];
    });
    m.line([0,6.14,-3.11],[0,6.14,6.63],.73,C.steel);
    ropeDrum(rotor,5.91,5.37);
    for(let i=0;i<11;i++){
      const a=i*TAU/11;
      rotor.line([5.91*cos(a),5.91*sin(a),-1.37],[6.79*cos(a),6.79*sin(a),1.81],.43,C.iron);
    }
    const water=m.at(5.41,17.61,.39).act(p=>[0,0,0,0,0,0,ease(p,.016,.249)]);
    spill(water,3.31,18.66,6.41);
    splash(m.at(6.11,0,6.74),.269,6.19,7.33,.872);
    for(let j=0;j<4;j++){
      const spray=m.at(5.17,6.97,2.31).act((p,w,r)=>{
        const u=clamp((p-.179-.081*j)/.39);
        return [4.23*u,1.46*u-9.67*u*u,3.74*u,.41*u,0,0,pulse(u,0,1)*w];
      });
      const q=m.rng(518+j);
      for(let i=0;i<m.n(24,14,9);i++)spray.fleck(q(-2,2),q(-2.41,2.71),q(-1.39,1.71),
        q(.119,.274),q(.227,.567),i%2?C.foam:C.spray,M.falls);
    }
  });

  // 24. A cup anemometer reacts before the heavier wind-pump rotor.
  // Continuous angle is the integral of a linear increase in speed.
  scene("gust","rotor",shore(21.3,36.4,{aim:19}),m=>{
    m.rock(0,-3.14,-1.31,16.41,7.29,11.13,C.slate);
    for(const s of both){
      m.line([s*6.87,2.86,-1.61],[s*.73,21.17,-1.61],.41,C.iron);
      for(let j=0;j<4;j++){
        const x=6.71-j*1.41;
        m.line([s*x,3.19+4.16*j,-1.61],[-s*(x-1.41),7.39+4.16*j,-1.61],.16,C.steel);
      }
    }
    m.line([0,21.21,-2.21],[0,21.21,3.73],.93,C.steel);
    const angle=p=>{
      const u=clamp((p-.067)/.439);
      return p*.189+.2195*u*u+max(0,p-.506);
    };
    const rotor=m.at(0,21.21,2.69).act((p,w,r)=>[0,0,0,0,0,angle(p)*(r?8.23:24.41)]);
    rotor.line([0,0,-.51],[0,0,1.94],1.29,C.rust,M.metal,.81);
    rotor.ring(0,0,.17,6.21,6.21,.19,C.iron);
    rotor.ring(0,0,.13,10.36,10.36,.11,C.steel);
    for(let i=0;i<14;i++){
      const pt=(d,a,h=0)=>[d*cos(i*TAU/14+a),d*sin(i*TAU/14+a),h];
      rotor.line(pt(1.09,0),pt(10.47,0),.13,C.steel);
      rotor.quad(pt(4.21,.23,-.03),pt(4.21,-.07,.23),pt(11.13,-.09,.79),pt(11.13,.281,-.31),
        i%4?C.bone:C.rust,M.metal);
    }
    m.post(-12.93,2.21,1.69,14.61,.26,C.steel);
    const meter=m.at(-12.93,14.31,2.21).act((p,w,r)=>[0,0,0,angle(p+.13)*(r?9.69:51.41)]);
    for(let j=0;j<3;j++){
      const f=meter.at(0,0,0,TAU*j/3);
      f.line([0,0,0],[2.43,0,0],.111,C.iron);
      f.orb(2.51,0,0,.61,.61,.41,C.amber,M.metal);
      f.line([2.51,0,.29],[2.51,0,.38],.49,C.ink,M.metal);
    }
  });
  scene("gust","cloth",shore(27.1,29.9,{aim:14}),m=>{
    m.rock(0,-3.41,-1.43,14.33,6.96,9.17,C.slate);
    for(const s of both){
      m.post(6.43*s,0,1.33,19.83,.39,C.cedar,M.wood,.29);
      m.line([s*6.43,14.61,0],[s*9.41,2.43,-6.31],.17,C.cane,M.fabric);
    }
    m.line([-6.43,18.93,0],[6.43,18.93,0],.157,C.steel);
    const sack=m.at(0,18.77,.17).act((p,w,r,t,water)=>{
      const u=clamp((p-.257)/.73);
      const [x,z]=m.wind(water,17.71*u,1);
      const down=13.87*u*u;
      return [x,3.61*sin(u*PI)-down,z,atan2(x,z)*ease(u,0,.43),-.91*u,.36*sin(u*11.41)];
    });
    const n=m.n(9,7,5);
    let fabric=sack;
    for(let j=0;j<4;j++){
      const start=.257+.033*j;
      const panel=fabric.act((p,w,r)=>{
        const u=ease(p,start,start+.31);
        return [0,0,0,0,.23*u+(r?.11:.26)*sin((r?13:31)*p-.97*j)*w*(.56+.44*u)];
      });
      const edge=(i,k)=>{
        const u=i/n;
        return [11.77*(u-.5),-1.76*k,.21*sin(TAU*2.39*u)+.074*cos(TAU*4*u)];
      };
      for(let i=0;i<n;i++)panel.quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),
        j%2?C.ivory:0xcc3831,M.fabric);
      for(let i=0;i<n;i++)panel.line(edge(i,1),edge(i+1,1),.057,j%2?C.paper:C.scarlet,M.fabric);
      fabric=panel.at(0,-1.76,0);
    }
    for(const s of both){
      const fray=m.at(6.33*s,18.94,.07).act(p=>[0,0,0,0,0,-s*1.27*(1-ease(p,.237,.29))]);
      fray.line([0,0,0],[0,-1.01,0],.079,C.cane,M.fabric);
    }
  });

  // 87. Inshore rookery, opposite the sea lion on the whaling plant's
  // jetty. A pup pushes off the rock with both foreflippers and swims out.
  function pupPath(p) {
    const shift=ease(p,.089,.361),u=clamp((p-.314)/.16),out=ease(p,.471,.99);
    return [1.01+5.73*out,2.14+.24*shift-3.13*u*u+.48*out,-4.31+2.89*shift+3.17*u+8.29*out,
      .63*out,.93*pulse(p,.32,.517)+.11*sin(p*18),.17*sin(p*14.63)];
  }
  scene("valdes","seal",sea(17.3,10.3,{path:pupPath}),m=>{
    for(let i=0;i<5;i++){
      const f=m.at(4.36*i-8.72,0,-6.11-1.76*cos(i*2.7));
      f.rock(0,-2.61,0,4.87,i===2?4.71:5.17+1.79*sin(i*2.27),4.61,C.rock);
    }
    m.box(0,1.31,-4.31,7.36,1.71,6.43,0x714734,M.rock);
    const pup=m.act();
    const shade=0x5b3931;
    pup.orb(0,.51,0,.49,.59,1.17,shade,M.matte);
    pup.line([0,.63,.61],[0,1.23,.77],.47,shade,M.matte,.31);
    pup.orb(0,1.37,.91,.39,.39,.46,shade,M.matte);
    pup.orb(0,1.26,1.29,.29,.21,.23,0xba8d68,M.matte);
    pup.orb(0,1.34,1.49,.136,.083,.061,C.ink,M.glass);
    for(const s of both) {
      pup.orb(.21*s,1.477,1.21,.081,.079,.087,C.ink,M.glass,6);
      pup.orb(.31*s,1.44,.74,.087,.139,.11,0x44291d,M.matte,6);
      if(m.mid)for(let k=-1;k<=1;k++)pup.line([.139*s,1.24,1.43],[.58*s,1.23+.097*k,1.38],.013,C.sand,M.matte,.006);
      const arm=pup.at(s*.32,.41,.42).act(p=>{
        const push=ease(p,.26,.41),stroke=sin(39*p)*pulse(p,.491,.998);
        return [0,0,0,s*(.42+.89*push+.76*stroke),0,-s*.44];
      });
      arm.orb(.46*s,0,0,.61,.094,.21,shade,M.matte);
      const fluke=pup.at(0,.48,-.89).act(p=>[0,0,0,0,.36*sin(24*p)]);
      fluke.tri([0,.11,0],[.17*s,0,-.57],[.61*s,.09,-.54],shade,M.matte);
      fluke.line([0,0,0],[.24*s,0,-.41],.14,shade,M.matte,.093);
    }
    splash(m.at(1.11,0,1.98),.442,4.11,3.54,.793);
  });
  function whaleBack(p) {
    const rise=ease(p,.043,.392),dive=ease(p,.756,.986);
    const k=sin(PI*p);
    return [5.43-11.21*p,-7.41+6.84*rise-7.81*dive,-5.43+14.28*p,
      -.66-.23*k,-.236*pulse(p,.094,.536)+.31*pulse(p,.621,.984),.103*k];
  }
  scene("valdes","whale",sea(23.7,14.7,{draft:16.4,aim:3,path:whaleBack}),m=>{
    const f=m.float();
    const hide=0x273342;
    flightBody(f,[[-7.31,-.34,.27,.39,hide],[-4.87,-.37,.69,.79,hide],[-1.27,-.11,1.76,1.41,hide],
      [1.73,.14,2.03,1.73,hide],[4.71,.017,1.53,1.37,hide],[6.68,-.06,.96,.91,hide],
      [7.31,-.14,.47,.47,hide]],m.n(19,13,9));
    const tail=f.at(0,-.23,-6.49).act(p=>[0,0,0,0,.34*sin(p*TAU*1.79)]);
    for(const s of both) {
      f.orb(1.49*s,.43,4.46,.136,.129,.19,C.ink,M.glass);
      f.orb(.53*s,1.31,4.03,.267,.193,.61,0x646054,M.matte,6);
      f.tube([[.36*s,-.41,7.16],[1.13*s,-.33,6.41],[1.51*s,-.44,4.91]],.084,C.bone,M.matte);
      const fin=f.at(1.46*s,-.42,2.03).act(p=>[0,0,0,0,0,s*(-.33+.21*sin(TAU*p*1.33))]);
      fin.quad([0,.03,0],[2.46*s,0,-3.11],[1.47*s,.01,-3.73],[0,-.17,-1.34],C.iron,M.matte);
      fin.line([0,0,0],[2.31*s,.06,-3.09],.21,C.iron,M.matte,.126);
      tail.quad([0,.03,0],[1.97*s,.13,-.41],[3.43*s,.19,-2.23],[0,.09,-1.49],hide,M.matte);
      tail.line([0,-.13,0],[2.36*s,.04,-1.11],.34,hide,M.matte,.08);
    }
    const blow=f.at(0,1.53,3.43);
    for(const s of both) {
      blow.orb(.23*s,0,0,.13,.071,.29,C.ink,M.matte);
      const gout=blow.at(.23*s,0,0).act(p=>{
        const u=pulse(p,.361,.714);
        return [0,0,0,0,0,-s*.37,u];
      });
      plume(gout,10.26,1.07,C.foam,.347,1.07);
      gout.line([0,0,0],[0,3.54,.11],.116,C.foam,M.veil,.469);
      const q=m.rng(245+s);
      for(let i=0;i<m.n(47,24,11);i++){
        const t=q(.18,1),h=t*7.31;
        gout.fleck(q(-1,1)*t*t,h,q(-1.07,1.07)*t,q(.031,.119),q(.134,.47),C.foam,M.spray);
      }
    }
    // A long band of white water rides the shoulders before the spout.
    const wash=m.float(p=>{
      const [x,,z,yaw]=whaleBack(p);
      const k=ease(p,.209,.317)*(1-ease(p,.763,.928));
      return [x,.096,z,yaw,0,0,k];
    });
    for(const d of both)for(let i=0;i<13;i++){
      const x=d*(.87+.34*i),z=5.61-.91*i;
      wash.quad([x,.061,z],[x+.56*d,.13,z-.17],[x+.89*d,.04,z-1.24],
        [x+.31*d,.031,z-.92],i%2?C.foam:C.ice,M.spray);
      wash.fleck(x,.23+.13*cos(i),z,.23,.47,C.foam,M.spray);
    }
    splash(m.at(.73,0,1.07),.306,7.19,2.61,.796);
  });
  // Each pair of piles stays in the bed while the three jointed decks
  // shear loose, rotate around the broken end, and settle into the waves.
  scene("valdes","pierFall",sea(23.4,16.9,{aim:5,draft:6.41}),m=>{
    m.rock(-13.29,-3.89,-4.87,6.43,10.26,7.51,C.slate);
    m.box(-13.63,6.77,-4.47,8.16,1.34,10.63,C.cedar,M.wood);
    m.post(-15.27,-5.11,7.13,13.43,.49,C.rust);
    m.post(-15.27,-5.11,13.37,14.26,.59,C.amber,M.light);
    const q=m.rng(879);
    for(const [j,hit] of [.379,.52,.67].entries()){
      const x=-9.56+8.43*j,z=-1.87+1.47*j;
      const panel=m.at(x,0,z,-.171);
      for(const s of both){
        panel.post(.21,s*2.93,-3.61,7.31,.53,C.cedar,M.wood);
        panel.line([.29,1.41,s*2.93],[2.71,6.16,s*2.96],.39,C.rust);
      }
      const snap=hit-.225;
      const deck=panel.act(p=>{
        const u=clamp((p-snap)/.225),after=clamp((p-hit)/.314);
        return [1.13*u,6.89-5.46*u*u-1.91*after,3.63*u+.91*after,.14*u,.17*u,-.81*u+.77*after];
      });
      for(let i=0;i<7;i++){
        deck.box(.57+i*1.21,.046*cos(i),0,1.13,.53,q(6.31,6.87),i%3?C.oak:C.cedar,M.wood);
      }
      for(const s of both)deck.box(4.11,-.49,s*2.39,8.33,.81,.61,C.rust,M.metal);
      const rail=deck.at(0,0,-3.13).act(p=>[0,0,0,0,-1.91*ease(p,snap,hit+.07)]);
      for(let i=0;i<4;i++)rail.post(.47+i*2.39,0,.13,2.11,.107,C.rust);
      rail.line([0,2.13,0],[8.46,2.13,0],.149,C.amber);
      const chips=panel.at(1.01,6.67,1.36).act(p=>{
        const u=clamp((p-snap)/.291);
        return [1.34*u,-8.13*u*u,3.16*u,1.36*u,0,0,pulse(u,0,1)];
      });
      for(let i=0;i<m.n(16,12,7);i++){
        const d=chips.at(q(-1.73,1.61),q(-2.01,2.17),q(-2.77,3.61),q(0,PI));
        d.box(0,0,0,q(.49,1.34),.141,.163,i%2?C.oak:C.cane,M.wood);
      }
      splash(m.at(x+4.41,0,z+4.74),hit,6.57,6.91,min(1,hit+.314));
    }
  });

  // 94. Two press strokes drive the connecting rod against a fibrous
  // cane bed. The crushed stalks release a stream into the collecting pan.
  scene("mauritius","press",shore(17.3,25.9),m=>{
    m.box(0,.31,0,24.77,5.93,15.77,C.bone,M.rock);
    for(const s of both){
      m.post(7.41*s,-2.11,2.86,23.11,.71,C.rust);
      m.post(6.24*s,2.41,2.86,16.37,.46,C.iron);
      m.line([s*7.41,18.43,-2.11],[s*6.24,3.19,2.41],.44,C.steel);
      m.line([s*7.41,23.19,-2.11],[0,19.41,-2.11],.39,C.cedar,M.wood);
    }
    m.box(0,17.41,-2.11,16.77,1.34,1.74,C.rust,M.metal);
    m.box(0,6.34,1.39,13.33,1.31,6.81,C.iron,M.metal);
    const phase=p=>TAU*(p-.227)/.406;
    const run=p=>clamp((p-.024)/.812);
    const wheel=m.at(0,17.43,-.31).act(p=>[0,0,0,0,0,TAU*2*run(p)+PI]);
    timberWheel(wheel,5.46,2.17,C.rust,true);
    const height=p=>1+cos(phase(p));
    const press=m.act(p=>[0,11.76-1.98*height(.024+.812*run(p)),1.37]);
    press.box(0,0,0,11.74,1.41,5.19,C.rust,M.metal);
    for(let i=-5;i<=5;i++)press.box(1.01*i,-.69,0,.36,.33,5.19,C.steel,M.metal);
    wheel.rig([0,-1.98,1.37],press,[0,.77,0],.41,C.iron);
    const sugar=m.at(0,6.81,1.89).act(p=>[0,0,0,0,0,0,1,1-.379*height(.024+.812*run(p)),1]);
    for(let i=-5;i<=5;i++)sugar.line([i,.36,-1.94],[.93*i,1.56,2.41],.38,C.lime,M.wood,.23);
    m.box(0,3.66,6.43,12.41,.63,2.11,C.cedar,M.wood);
    const syrup=m.at(0,7.11,4.23).act(p=>{
      const k=pulse(p,.171,.414)+pulse(p,.577,.82);
      return [0,0,0,0,0,0,k,k,k];
    });
    for(let j=-2;j<=2;j++)syrup.line([j*1.77,0,0],[j*1.77,-3.13,2.19],.181,C.amber,M.paint,.116);
  });
  scene("mauritius","dodo",shore(14.1,11.3,{aim:4,
    lead:t=>t.difficulty==="novice"?(t.reverse?83:67)
      :t.difficulty==="rookie"?(t.reverse?95:79):undefined,
  }),m=>{
    m.rock(0,-3.26,-1.61,11.73,6.24,9.73,0xb26849,M.sand);
    m.box(0,2.91,1.91,15.71,.49,9.31,C.cane,M.sand);
    for(const s of both){
      const cover=m.at(4.13*s,3.04,-.83);
      cover.orb(0,1.04,0,3.67,2.71,2.83,C.fern,M.leaf);
      for(let j=0;j<m.n(6,4,3);j++)blade(cover.at(0,.86,0,TAU*j/6),3.49,.61,j%2?C.pine:C.lime,3.37);
    }
    const walk=p=>ease(p,.071,.796);
    const hen=m.at(0,3.16,-1.64,.17).act(p=>{
      const u=walk(p);
      return [0,0,6.81*u,0,0,0,1.31];
    });
    const body=hen.act(p=>{
      const u=walk(p);
      return [0,.71+.039*sin(TAU*8*u),0,0,.061*cos(TAU*8*u),.081*sin(TAU*4*u)];
    });
    body.orb(0,0,0,.34,.41,.53,0x6a6770,M.matte);
    body.orb(0,.13,-.23,.41,.33,.41,0x7d7776,M.matte);
    body.line([0,.13,.16],[0,.47,.269],.21,0x6a6670,M.matte,.16);
    const head=body.at(0,.53,.27).act(p=>[0,0,0,.61*sin(p*12.69),-.19*sin(24.61*p)]);
    head.orb(0,0,0,.19,.23,.217,0x544e54,M.matte);
    head.line([0,-.016,.14],[0,.017,.391],.103,C.ink,M.matte,.093);
    head.line([0,.017,.373],[0,-.044,.47],.099,C.amber,M.matte,.079);
    head.line([0,-.038,.47],[0,-.13,.487],.079,C.amber,M.matte,.019);
    for(const s of both){
      head.orb(.157*s,.047,.097,.043,.047,.047,C.honey,M.matte,6);
      head.orb(.189*s,.051,.113,.023,.023,.023,C.ink,M.glass,6);
      body.orb(.33*s,-.07,-.04,.113,.131,.23,C.iron,M.matte);
      body.orb(.081*s,.29,-.51,.113,.157,.21,C.ivory,M.matte);
      const foot=hen.act(p=>{
        const u=walk(p),a=TAU*4*u;
        return [s*.157,.027+.097*max(0,s*sin(a)),s*.177*cos(a)];
      });
      foot.line([0,0,0],[0,.36,-.039],.041,C.amber,M.matte,.069);
      for(const d of [-1,0,1])foot.line([0,0,0],[.12*d,0,.19],.029,C.amber,M.matte,.014);
    }
  });

  // T17 · 13. Three bolted water cannons send visible jets in sequence
  // toward a lower splash pool. The racing lane's gun uses the water solver.
  scene("marina","waterguns",sea(25.1,18.3),m=>{
    m.box(0,1.36,-7.76,33.11,4.87,8.74,C.cane,M.rock);
    for(const [j,start] of [.149,.281,.413].entries()) {
      const hue=[C.scarlet,C.lime,C.lapis][j];
      const gun=m.at(10.43*(j-1),3.64,-7.11,.16*(1-j));
      gun.post(0,0,-.17,2.89,1.61,hue,M.paint,.81);
      gun.orb(0,2.91,0,1.31,1.31,1.31,C.ivory,M.metal);
      const barrel=gun.at(0,2.91,0).act(p=>[0,0,0,0,-.59*ease(p,start-.123,start)]);
      barrel.line([0,0,-1.37],[0,0,3.54],.94,hue,M.paint,.67);
      barrel.line([0,0,3.36],[0,0,4.11],.87,C.ink,M.metal);
      barrel.line([0,0,3.57],[0,0,3.93],.94,C.amber,M.paint);
      const muzzle=gun.at(0,5.19,3.39);
      jet(muzzle,0,-9.41,17.41,5.13,.53,start);
      splash(gun.at(0,-3.64,20.83),start+.23,6.51,4.46,min(1,start+.609));
      for(const s of both) {
        const f=gun.at(3.41*s,.13,0);
        f.post(0,0,.03,1.37,.144,C.navy);
        f.line([0,1.34,-3.11],[0,1.34,3.11],.113,C.navy);
        f.at(0,0,-1.61,.71*s).person(C.amber,{cap:hue});
      }
    }
  });

  // Reconstruct the lip of the bucket already installed on the tower.
  // Its current angle controls the pour. Water reaches the edge of the
  // platform first, then the foreground pool in two cascades.
  function bucketLip(p) {
    const a=1.58*sin(ease(p)*PI);
    return [0,37.59+1.23*cos(a)-4.47*sin(a),-2+4.47*cos(a)+1.23*sin(a)];
  }
  scene("marina","bucketTip",hero("marina",{path:bucketLip,aim:29}),m=>{
    const lip=m.act();
    const sheet=lip.act(p=>{
      const u=ease(p,.143,.291)*(1-ease(p,.551,.69));
      const [,y,z]=bucketLip(p);
      return [0,0,0,0,0,0,u,(y-30.21)*u,(11.43-z)*u];
    });
    spill(sheet,4.06,1,1,C.spray);
    for(const s of both){
      const crest=m.at(0,30.74,7.41,.63*s).act(p=>{
        const u=ease(p,.193,.347)*(1-ease(p,.533,.759));
        return [0,0,0,0,0,0,u,u,u];
      });
      spill(crest,5.36,.98,8.13,C.surge);
      const spillway=m.at(4.79*s,30.37,13.97,.41*s).act(p=>{
        const u=ease(p,.296,.49)*(1-ease(p,.61,.877));
        return [0,0,0,0,0,0,u,u,u];
      });
      spill(spillway,5.93,31.29,11.31);
      splash(m.at(9.39*s,0,24.16),.49,8.41,7.33,.939);
    }
  });

  // 51. A three-stroke bell under a blue cupola. Each swing is shorter
  // than the last, and the clapper lags the shell by a fraction of a turn.
  scene("santorini","bells",shore(19.3,30.4,{aim:14}),m=>{
    m.rock(0,-3.46,-1.14,15.43,7.61,11.29,C.bone);
    m.box(0,5.31,-.27,19.11,4.31,11.64,C.paper,M.rock);
    for(const s of both){
      m.box(s*6.37,13.61,0,3.37,13.16,7.31,C.paper,M.rock);
      m.box(s*6.37,9.21,0,3.89,.71,7.61,C.lapis,M.paint);
      m.post(10.74*s,.39,1.04,9.31,2.17,C.ivory,M.rock,2.41);
      for(let j=0;j<5;j++)m.orb(s*(10.44+.91*sin(j*.91)),9.84+.77*cos(j*2.7),.67+1.73*cos(j),
        1.24,1.37,1.53,j%2?C.berry:C.rose,M.leaf,7);
    }
    curve(m,m.n(21,14,9),u=>[5.31*cos(PI*u),17.81+4.76*sin(PI*u),2.71],.91,.91,C.ivory,M.rock,8);
    m.box(0,20.79,0,16.91,2.19,8.11,C.paper,M.rock);
    m.post(0,0,21.73,22.69,6.61,C.lapis,M.paint);
    m.turn([[22.64,6.37,C.lapis,0,0,.91],[24.16,6.09,C.lapis,0,0,.91],
      [25.64,4.67,C.lapis,0,0,.91],[26.63,2.77,C.lapis,0,0,.91],
      [27.13,.37,C.lapis]],m.n(21,13,9),M.paint);
    m.post(0,0,26.61,29.61,.13,C.cane);
    m.line([-.91,28.61,0],[.91,28.61,0],.13,C.cane);
    const swing=(p,d)=>{
      let sum=0;
      for(const [i,t] of [.115,.448,.781].entries()){
        const u=clamp((p-t+.071)/.277);
        sum+=sin(TAU*u)*(.81-.19*i)*sin(PI*u)**.54;
      }
      return sum*d;
    };
    const f=m.at(0,19.64,.37);
    const bell=f.act((p,w,r)=>[0,0,0,0,0,swing(p,r?.51:1)]);
    bell.turn([[-6.43,3.46,C.cane],[-6.11,3.57,C.honey],[-5.61,2.86,0xba7a38],
      [-3.61,2.03,0x96602a],[-1.81,1.77,C.cane],[-1.26,.84,C.cane],[0,.43,C.iron]],m.n(19,13,9),M.metal);
    const tongue=f.act((p,w,r)=>[0,0,0,0,0,swing(p-.041,r?.57:1.13)]);
    tongue.post(0,0,-6.91,-.21,.17,C.iron);
    tongue.orb(0,-7.01,0,.69,.74,.71,C.iron,M.metal);
  });
  scene("santorini","gangway",sea(23.8,17.6),m=>{
    const ferry=m.craft(23.61,8.11,1.11,p=>[-5.61-3.13*ease(p,.61,.96),0,.74*ease(p,.67,.94),-PI/2]);
    const deck=ferry.hull(23.61,8.11,2.43,1.11,C.lapis,false);
    deck.at(0,0,2.81).cabin(6.76,4.11,14.31,C.paper);
    deck.at(0,4.13,5.71).cabin(6.61,2.61,6.33,C.ivory);
    deck.at(0,6.76,6.14).mast(3.17,C.paper);
    deck.post(0,.14,4.13,6.77,1.21,C.lapis);
    deck.post(0,.14,6.73,7.41,1.27,C.scarlet);
    const ramp=deck.at(0,.01,-11.63).act(p=>[0,0,0,0,-.07+1.61*ease(p,.17,.63)]);
    ramp.box(0,0,-4.41,6.37,.37,8.81,C.lapis,M.metal);
    for(let j=0;j<11;j++)ramp.box(0,.211,-.47-.77*j,6.31,.09,.13,C.steel,M.metal);
    for(const s of both){
      ramp.line([s*2.91,.27,0],[s*2.91,.27,-8.71],.13,C.amber);
      deck.post(3.46*s,-10.61,.03,6.93,.19,C.steel);
      deck.rig([s*3.46,6.71,-10.61],ramp,[s*2.96,.21,-7.76],.067,C.iron);
      deck.at(3.51*s,.09,-6.31,s*.417).person(s>0?C.amber:C.scarlet,{cap:C.ivory});
      m.post(17.91,5.31*s,-3.11,3.17,.69,C.rock,M.rock);
    }
    m.box(17.73,1.11,0,7.43,1.44,12.67,C.slate,M.rock);
    for(const s of both)m.post(14.86,5.43*s,1.79,2.93,.31,C.amber);
  });

  // 62. Two drums answer one another every tenth of the active phrase.
  // Each pair of hands pivots at the shoulders. The skin flexes in time.
  function paradeDrum(m,paint,index) {
    m.post(0,0,-.29,3.87,1.77,paint,M.paint,2.17);
    for(const y of [.13,3.89])m.post(0,0,y,y+.23,y>1?2.27:1.98,C.cane,M.metal);
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      m.line([1.98*sin(a),.31,1.98*cos(a)],[2.17*sin(a+.24),3.91,2.17*cos(a+.24)],.073,C.ivory,M.fabric);
    }
    const beat=p=>{
      const cycles=(p-.043-.1*index)/.2;
      return max(0,cos(TAU*cycles))**3;
    };
    const skin=m.at(0,4.16,0).act((p,w)=>[0,-.093*beat(p)*w,0]);
    skin.post(0,0,-.13,.01,2.09,C.ivory,M.fabric);
    const side=index?1:-1;
    m.box(3.21*side,2.84,0,3.11,.43,3.67,C.terra,M.wood);
    for(const d of both)m.post(3.83*side,1.27*d,-.13,2.74,.22,C.cedar,M.wood);
    const artist=m.at(2.71*side,3.04,0,-side*PI/2);
    artist.person(C.lagoon,{cap:paint,articulatedArms:true});
    for(const s of both) {
      const arm=artist.at(.21*s,1.39,0).act((p,w)=>[0,0,0,0,-.89+1.03*w*beat(p)]);
      arm.line([0,0,0],[s*.17,-.13,.43],.097,C.lagoon,M.fabric);
      arm.line([s*.17,-.13,.43],[s*.19,.01,.81],.064,0xa46241,M.matte);
      arm.line([s*.19,.01,.67],[s*.46,-.01,1.99],.061,C.oak,M.wood);
      arm.orb(.46*s,-.01,1.99,.186,.171,.179,C.terra,M.fabric);
    }
    const accent=m.act((p,w)=>[0,0,0,0,0,0,.91+.119*beat(p)*w,1,.91+.119*beat(p)*w]);
    accent.post(0,0,2.94,3.53,2.19,C.honey,M.light);
  }
  scene("barbados","drums",sea(16.7,16.9),m=>{
    m.post(0,0,-2.76,2.17,13.81,C.lagoon,M.paint,12.74);
    m.post(0,0,2.13,2.76,13.46,C.cane,M.wood);
    for(const [index,s] of both.entries()){
      const hue=s<0?C.scarlet:C.lapis;
      paradeDrum(m.at(s*4.43,2.71,.97),hue,index);
      m.post(10.41*s,-3.33,2.51,14.47,.37,C.oak,M.wood);
      m.tri([10.37*s,14.21,-3.26],[10.37*s,10.79,-3.26],[6.36*s,12.79,-3.89],hue,M.flag);
    }
    m.line([-10.41,13.41,-3.31],[10.41,13.41,-3.31],.31,C.cane,M.wood);
    for(let j=-4;j<=4;j++) {
      const x=j*2.11,y=11.11+.13*j*j;
      m.line([x,13.39,-3.31],[x,y,-3.31],.051,C.cane,M.fabric);
      m.tri([x-.81,y,-3.31],[x+.81,y,-3.31],[x,y-1.29,-3.31],
        [C.honey,C.rose,C.mint][(j+4)%3],M.flag);
    }
  });
  function tandem(p,i,parachute) {
    const s=both[i],u=ease(p,.036+.11*i,.863+.114*i);
    const x=-31.46+41.11*u,z=7.43*s+2.93*sin(PI*u);
    if(parachute)return [x,13.61+5.33*sin(PI*u),z,PI/2,-.12,.21*s*sin(u*TAU)];
    return [x+22.31,0,z,PI/2,.041*s*sin(PI*u),0];
  }
  scene("barbados","parasail",sea(39.1,32.4,{aim:14,path:p=>tandem(p,0,true)}),m=>{
    for(let i=0;i<2;i++){
      const chute=m.act(p=>tandem(p,i,true));
      const hue=i?C.scarlet:C.honey;
      chute.chute(hue);
      const boat=m.craft(7.91,2.41,.61,p=>tandem(p,i,false));
      const deck=boat.hull(7.91,2.41,.91,.61,hue);
      deck.at(0,0,.91).cabin(1.71,.83,2.44,C.ivory);
      deck.at(0,.13,-.71).person(C.navy,{cap:hue,crouch:.21,lean:.19});
      for(const d of both)deck.line([.73*d,.09,-2.36],[0,1.11,-2.36],.067,C.steel);
      deck.rig([0,1.11,-2.36],chute,[0,.86,.27],.049,C.cane);
      boat.wake(7.91,2.41,.036+.11*i,.863+.114*i);
    }
  });

  // 72. At the side stage, a second troupe opens a ceremonial fan
  // against the sky. Each tapered feather has a central shaft and barbs.
  function feather(m,h,hue) {
    const n=m.n(13,9,5);
    const pt=(i,d)=>{
      const u=i/n,w=1.37*sin(PI*(.03+.94*u))**.61;
      return [d*w+.59*u*u,h*u,.34*w*Math.abs(d)+.71*u*u];
    };
    for(let i=0;i<n;i++)for(const d of both){
      const tint=i/n>.76?C.honey:i/n<.67?hue:C.ivory;
      m.quad(pt(i,0),pt(i,d),pt(i+1,d),pt(i+1,0),tint,M.fabric);
      if(m.mid&&i%2===0)m.line(pt(i,0),pt(i+1,d),.047,C.cane,M.fabric,.021);
    }
    curve(m,n,u=>pt(u*n,0),.113,.047,C.cane,M.wood,4);
  }
  scene("tahiti","fan",shore(20.3,25.9,{
    layout:t=>t.difficulty==="rookie"?{station:41,side:-1}:null
  }),m=>{
    m.rock(0,-2.61,-2.17,16.33,5.69,11.31,C.rock);
    m.box(0,3.54,0,24.71,1.43,11.47,C.cedar,M.wood);
    m.post(0,0,2.13,11.43,3.41,C.oak,M.wood,4.43,8);
    m.post(0,0,9.43,10.36,4.53,C.scarlet,M.paint,4.76);
    m.post(0,0,10.79,11.41,4.76,C.cane,M.metal);
    for(const s of both){
      m.ring(s*1.67,8.91,3.71,1.21,.76,.19,C.cane,M.wood);
      m.orb(s*1.56,8.93,3.71,.56,.47,.29,C.ink,M.paint);
      m.line([s*.16,6.41,4.21],[s*2.39,7.17,3.66],.31,C.cane,M.wood);
      m.line([s*2.39,7.17,3.66],[s*2.79,6.21,3.47],.26,C.terra,M.wood);
      for(let j=0;j<4;j++)m.post(s*(.29+j*.49),4.09-j*.073,5.71,6.26,.19,C.ivory,M.rock);
    }
    for(let j=-5;j<=5;j++){
      const f=m.at(0,9.91,.094*j).act(p=>[0,0,0,0,0,j*(.028+.259*ease(p,.081,.626))]);
      feather(f,13.43-1.11*Math.abs(j),[C.lagoon,C.terra,C.scarlet,C.lime,C.sand][(j+5)%5]);
    }
  });
  scene("tahiti","skyLanterns",shore(24.6,42.3,{aim:16}),m=>{
    m.rock(0,-3.39,-1.34,17.41,6.51,13.21,C.bone,M.sand);
    m.box(0,3.41,0,27.69,.87,13.43,C.oak,M.wood);
    for(const s of both){
      m.line([-13.61,5.03,s*5.61],[13.61,5.03,s*5.61],.094,C.cane,M.fabric);
      for(let j=-4;j<=4;j++)m.post(j*3.23,s*5.61,3.31,5.31,.119,C.cedar,M.wood);
      lantern(m.at(s*12.89,6.41,-5.61),.83);
      m.post(s*12.89,-5.61,4.31,6.97,.13,C.cedar,M.wood);
    }
    for(let j=-5;j<=5;j++){
      const hue=j%2?C.amber:C.scarlet;
      const frame=m.at(2.17*j,5.14,2.17*sin(3.43*j));
      if(j%2!==0)frame.at(-.69,-1.29,-.57,.14*j).person(hue,{hands:[[-.12,1.31,.29],[.21,1.61,.37]]});
      const start=.037*(j+5);
      const shell=frame.act((p,w,r,t,water)=>{
        const u=ease(p,start,1.03+.041*j),h=29.63+3.41*sin(j);
        const [x,z]=m.wind(water,u*7.13);
        return [x,h*u,z,(r?.33:.97)*sin(j+4.31*p),.089*sin(9*p+j),.067*cos(9*p+.7*j)];
      });
      const n=m.n(11,8,6);
      shell.turn([[0,.47,C.cane],[.16,.54,C.honey],[.71,.89,hue],
        [1.71,.77,hue],[2.13,.61,hue],[2.27,.39,C.honey]],n,M.fabric);
      shell.orb(0,.71,0,.62,.89,.62,0xffcb70,M.light,6);
      shell.orb(0,.91,0,.99,1.46,.99,hue,M.veil,6);
      if(m.mid)for(const d of both)shell.line([d*.47,.11,0],[d*.63,2.14,0],.041,C.cane,M.fabric);
    }
  });

  // 100. A roulette table on the lower promenade has a turning wheel.
  // The bead loses speed, crosses the deflectors, then locks to one slot.
  function marble(p){
    const u=ease(p,0,.783),land=ease(p,.656,.78);
    const a=TAU*(2.76*(1-(1-u)**1.43)-.913*ease(p,.018,.89));
    const r=7.21-2.21*land;
    return [r*cos(a),10.63+r*sin(a),3.57+.34*pulse(p,.669,.796)*sin(p*111)];
  }
  scene("monaco","roulette",shore(19.3,23.1,{aim:11,path:marble}),m=>{
    m.box(0,.23,-.33,29.61,4.97,13.41,C.sand,M.rock);
    for(const s of both){
      adobe(m,11.41*s,.17,-1.69,16.73,1.61,C.ivory);
      m.orb(s*11.41,18.11,-1.69,2.66,2.28,2.66,C.iron,M.metal);
      m.post(s*11.41,-1.69,19.86,21.21,.119,C.cane);
      for(const d of both)m.line([10.67*s,5.41,1.89*d],[s*6.43,10.41,0],.41,C.cane);
    }
    const root=m.at(0,10.63,0);
    root.line([0,0,-1.16],[0,0,2.16],8.36,C.cedar,M.wood);
    root.ring(0,0,2.77,7.97,7.97,.41,C.cane);
    root.ring(0,0,2.76,6.61,6.61,.24,C.cane);
    const disc=root.at(0,0,2.47).act(p=>[0,0,0,0,0,-TAU*.913*ease(p,.018,.89)]);
    const v=(i,r,z)=>[r*cos(i*TAU/37),r*sin(i*TAU/37),z];
    for(let j=0;j<37;j++){
      const color=j===0?C.pine:j%2?C.scarlet:C.ink;
      disc.quad(v(j,2.87,.31),v(j,6.34,.31),v(j+1,6.34,.31),v(j+1,2.87,.31),color,M.paint);
      disc.line(v(j,2.96,.417),v(j,6.31,.417),.083,C.cane);
      if(m.mid)disc.orb(...v(j+.5,3.67,.43),.21,.21,.057,C.paper,M.paint,5);
    }
    disc.ring(0,0,.41,2.89,2.89,.16,C.cane);
    disc.line([0,0,.31],[0,0,2.31],.73,C.cane,M.metal,.37);
    for(const s of both)disc.line([s*2.14,0,2.23],[0,0,2.23],.181,C.cane);
    m.act().orb(0,0,0,.51,.51,.51,C.ivory,M.light);
  });

  // The rocket and the shell have separate phases. Spark positions are
  // individual radial velocities applied to a common ballistic age. Neither
  // flare nor smoke is a full-screen flash. The visual gust bends the bloom.
  function salvo(m,burst,apex,radius,color,secondary,seed,span=.217) {
    const q=m.rng(seed);
    const [x,y,z]=apex;
    const start=burst-min(.194,.92*burst);
    const rocket=m.act((p,w,r)=>{
      const u=clamp((p-start)/(burst-start)),k=sin(PI*u)**.43*w;
      return [x*u,y*u*(1.34-.34*u),z*u,0,0,0,k];
    });
    rocket.line([0,.31,0],[-x*.117,-y*.117,-z*.117],.26,C.honey,M.light,.057);
    rocket.orb(0,0,0,.39,.61,.39,C.ivory,M.light,6);
    const shell=m.at(x,y,z).act((p,w,r,t,water)=>{
      const u=clamp((p-burst)/span),a=1-(1-u)**1.81;
      const [x,z]=m.wind(water,u*u*radius*.19);
      const k=(.091+.91*a)*ease(u,0,.043)*(1-ease(u,.86,1))*w*(r?.74:1);
      return [x,-.44*radius*u*u,z,.061*u,0,0,k];
    });
    const n=m.n(61,39,23);
    for(let i=0;i<n;i++) {
      const a=i*2.39996323,b=1-2*(i+.5)/n;
      const v=Math.sqrt(1-b*b),d=radius*q(.66,1.03);
      const willow=seed%2===1;
      const px=d*v*cos(a),py=d*(willow?.42+.61*b:b),pz=d*v*sin(a);
      const tail=(k,droop)=>[k*px,k*py-droop*radius,k*pz];
      const hue=i%4?color:secondary;
      const fall=willow?.263:.071;
      shell.fleck(px,py-radius*fall,pz,.024*radius,.069*radius,C.paper,M.light);
      shell.rod(tail(1,fall),tail(.771,.33*fall),radius*.023,radius*.019,hue,M.light,3);
      shell.rod(tail(.771,.33*fall),tail(.47,0),radius*.019,radius*.007,hue,M.paint,3);
      if(m.mid)shell.rod(tail(.47,0),tail(.24,.01),radius*.015,radius*.004,hue,M.veil,3);
      if(m.near)for(let k=0;k<2;k++){
        const point=tail(.31+.09*k,.023*k);
        shell.fleck(...point,.013*radius,.037*radius,hue,M.light);
      }
    }
    const glow=m.at(x,y,z).act((p,w,r)=>{
      const u=pulse(p,burst,burst+.106);
      return [0,0,0,0,0,0,u*w*(r?.33:1)];
    });
    glow.orb(0,0,0,.29*radius,.29*radius,.29*radius,secondary,M.veil,7);
    glow.orb(0,0,0,.126*radius,.126*radius,.126*radius,color,M.light,6);
  }
  scene("monaco","fireworks",sea(51.7,77.9,{aim:27,lead:179,draft:6}),m=>{
    for(const [j,s] of both.entries()){
      const yacht=m.craft(26.77,6.71,1.41,()=>[16.73*s,0,2.61*s,.37*s]);
      const deck=yacht.hull(26.77,6.71,2.41,1.41,j?C.ivory:C.navy);
      deck.at(0,0,-1.17).cabin(5.36,2.69,10.36,C.ivory,C.glass);
      deck.at(0,2.69,-1.61).cabin(4.79,2.13,7.11,C.paper,C.navy);
      deck.at(0,4.83,0).mast(3.74,C.cane);
      for(const d of both){
        deck.line([3.11*d,1.11,-9.41],[3.16*d,1.11,4.41],.073,C.steel);
        for(let i=0;i<6;i++)deck.post(3.11*d,-9.41+i*2.76,.11,1.11,.046,C.steel);
      }
      const tube=deck.at(0,.17,-9.91);
      tube.post(0,0,0,1.71,.77,C.iron);
      tube.post(0,0,1.61,1.84,.93,C.scarlet);
      salvo(tube.at(0,1.94,0),[.23,.45][j],[6.36*s,39.43+6.11*j,1.23],17.76,
        j?0x2353ff:0xff1b43,C.honey,300+j,.27);
      salvo(tube.at(0,1.94,0),[.67,.814][j],[-6.19*s,51.13-8.67*j,-1.13],17.31,
        j?C.mint:C.honey,j?0xeb0d83:C.scarlet,304+j,j?.184:.276);
    }
  });

  // T18 · 66. The lake garden has seven stepped jets with individual
  // valves. Each jet has a central core and a crown of descending ribbons.
  function fountain(m,h,r,spread,start,duration,hue=C.spray) {
    const jet=m.act((p,w)=>{
      const u=ease(p,start,start+duration)*w;
      return [0,0,0,0,0,0,u,u,u];
    });
    const layers=m.n(11,8,5);
    jet.turn([[0,r*.91,hue],[.39*h,r,hue],[.74*h,r*1.14,C.spray],
      [.91*h,r*1.46,C.foam],[h,r*.46,C.foam]],m.n(11,7,5),M.falls);
    const q=m.rng(2437);
    const rays=m.n(6,4,3);
    for(let i=0;i<rays;i++){
      const a=i*TAU/rays;
      const apex=q(.63,.94)*h,reach=q(.61,1.11)*spread;
      const arm=jet.at(0,0,0,a);
      const pt=u=>[r*.29*sin(u*5.31),4*apex*u*(1-u),.61*r+reach*u*u];
      curve(arm,layers,pt,.21*r,.063*r,i%3?C.foam:hue,i%2?M.spray:M.falls,3);
      if(m.mid)for(let k=0;k<4;k++){
        const [x,y,z]=pt(q(.56,.91));
        arm.fleck(x+q(-1,1)*r,y,z+q(-1,1)*r,.16*r,.63*r,C.foam,M.spray);
      }
    }
  }
  scene("como","fountain",sea(26.9,32.3,{aim:13}),m=>{
    for(let j=0;j<7;j++){
      const x=6.16*(j-3),y=1.36+j*1.41,z=4.17-1.33*j;
      const bowl=m.at(x,0,z);
      bowl.post(0,0,-2.14,y-.69,2.13,C.ivory,M.rock,1.57);
      bowl.post(0,0,y-.81,y,1.43,C.sand,M.rock,3.19);
      bowl.post(0,0,y,y+.16,3.14,C.lagoon,M.falls);
      bowl.ring(0,y+.19,0,3.21,3.21,.16,C.ivory,M.rock,true);
      fountain(bowl.at(0,y+.089,0),6.36+2.14*j,.41+.037*j,2.63,.07+.084*j,.231);
      if(j%2===0) {
        const flow=bowl.at(0,y+.11,2.97).act(p=>{
          const k=ease(p,.16+.084*j,.34+.084*j);
          return [0,0,0,0,0,0,k,k,k];
        });
        for(let l=-1;l<=1;l++)curve(flow,m.n(9,7,5),u=>[.61*l,-(y+.67)*u*u,2.97*u],
          .31,.17,l===0?C.foam:C.spray,M.falls,4);
      }
    }
    for(const s of both)splash(m.at(s*12.69,0,5.63),s<0?.29:.633,5.41,3.46);
  });
  scene("como","swans",sea(19.2,8.7),m=>{
    m.rock(-7.71,-1.47,-11.86,5.46,6.16,4.27,C.bone);
    const q=m.rng(662);
    for(let j=0;j<m.n(26,18,11);j++){
      const mat=m.at(q(-12.31,12.41),.04,q(-8.57,-6.29),q(0,TAU));
      mat.post(0,0,-.093,.071,.51,C.fern,M.leaf,.53,7);
      if(j%3===0)mat.orb(0,.29,0,.24,.31,.23,C.rose,M.leaf,6);
    }
    for(let j=0;j<4;j++) {
      const d=j-1.5,s=Math.sign(d);
      const bird=m.float(p=>{
        const u=ease(p,.137+.047*j,.884);
        return [d*(1.71+6.46*u),.116*sin(PI*u),-3.41+12.96*u/(.67+.34*Math.abs(d)),d*.67*u];
      });
      swan(bird,1.27,-.67*s);
      for(const wing of both){
        const f=bird.at(.34*wing,.41,.13).act((p,w,r)=>{
          const u=pulse(p,.07+.034*j,.798);
          return [0,0,0,0,0,wing*(.14+u*(.87+.617*sin((r?14:36)*p+j)))];
        });
        f.quad([0,0,.13],[wing*.87,.17,.13],[wing*1.21,.041,-.26],[0,0,-.67],C.ivory,M.fabric);
        if(m.mid)for(let i=0;i<5;i++){
          f.tri([wing*.36,0,-.21],[wing*.96,.14,-.077*i],[wing*(1.26-.109*i),0,-.39-.063*i],C.foam,M.fabric);
        }
      }
    }
    for(const s of both)splash(m.at(s*3.14,0,-1.47),.23,3.47,1.41,.671);
  });

  // 67. The original two cabins counterbalance each other. Keep each
  // bogie, door, light and pantograph on the vehicle it belongs to.
  function carriage(p,s) {
    const u=.5+s*.31*cos(TAU*ease(p));
    return [-33+58*u,14+34.22*u,s*4];
  }
  scene("lugano","funicular",hero("lugano",{aim:25,path:p=>carriage(p,1)}),m=>{
    for(const s of both) {
      const car=m.act(p=>carriage(p,s));
      const hue=s<0?C.amber:C.scarlet;
      m.line([-33,23.91,4*s],[25,58.13,4*s],.074,C.iron);
      for(const d of both) {
        const edge=car.at(0,0,2.84*d);
        edge.line([-4.76,-.07,0],[4.76,5.57,0],.193,C.ivory);
        for(let j=-1;j<=1;j++){
          const f=edge.at(j*3.11,4.13+1.83*j,0);
          f.box(-.67,.04,.031*d,1.14,2.71,.19,hue,M.paint);
          f.box(-.67,.63,.17*d,.77,1.13,.14,C.navy,M.glass);
          f.box(-.93,-.46,.23*d,.21,.17,.16,C.honey,M.metal);
          if(m.mid)f.line([.67,1.61,0],[.67,-1.21,0],.097,C.ivory);
        }
        edge.orb(4.79*d,3.49+2.79*d,0,.34,.29,.26,C.honey,M.light);
        const wheel=car.at(0,0,d*1.61).act(p=>[0,0,0,0,0,TAU*7.61*s*cos(TAU*ease(p))]);
        wheel.ring(0,0,0,.63,.63,.19,C.ink);
        wheel.line([-.67,0,0],[.67,0,0],.119,C.steel);
      }
      car.tube([[-1.36,5.46,0],[.47,7.81,0],[0,9.91,0]],.139,C.iron);
      car.line([0,9.91,-.96],[0,9.91,.96],.161,C.cane);
      const drive=m.at(s*8.46,16.14,-11.37).act(p=>[0,0,0,0,0,TAU*4*ease(p)]);
      m.line([s*8.46,16.14,-10.51],[s*8.46,-1.61,-10.51],.46,C.iron);
      ropeDrum(drive,2.07,1.64);
    }
  });
  scene("lugano","bell",shore(14.9,19.7),m=>{
    m.rock(0,-2.31,-.31,11.31,5.11,7.37,C.rock);
    m.box(0,6.31,-1.41,17.33,8.36,8.81,C.terra,M.rock);
    gable(m.at(0,10.43,-1.46),19.71,10.14,5.77,C.terra,C.slate);
    for(const s of both){
      sash(m.at(s*5.46,7.61,3.14),2.71,4.47,null,C.cane);
      m.post(2.61*s,4.26,1.61,12.61,.39,C.oak,M.wood);
      m.line([2.61*s,10.36,4.26],[.41*s,12.53,4.26],.21,C.oak,M.wood);
    }
    m.box(0,12.61,4.26,6.91,.69,1.41,C.iron,M.metal);
    const bell=m.at(0,12.61,4.63);
    const pulseAt=p=>pulse(p,.126,.301)+pulse(p,.323,.497);
    const tongue=bell.act(p=>[0,0,0,0,0,.67*pulseAt(p)]);
    tongue.post(0,0,-3.93,-.31,.11,C.cedar,M.wood);
    tongue.orb(0,-3.87,0,.47,.47,.47,C.iron,M.metal);
    const shell=bell.act(p=>[0,0,0,0,0,-.29*pulseAt(p-.047)]);
    shell.turn([[-3.73,2.33,C.cane],[-3.19,2.11,C.honey],[-2.91,1.73,C.cane],
      [-.71,1.21,0xaa702a],[-.41,.37,C.iron],[0,.37,C.iron]],m.n(19,13,9),M.metal);
    const hand=bell.at(-2.41,-5.43,.04).act(p=>[0,0,0,0,0,-.916+.91*pulseAt(p)]);
    hand.line([0,0,0],[0,2.41,0],.19,C.rust);
    hand.orb(0,2.31,0,.34,.33,.31,C.amber,M.paint);
  });

  // 69. An outwork on the moat, with three winches lifting a steel grid.
  scene("garda","portcullis",sea(21.3,25.9),m=>{
    for(const s of both){
      m.post(11.13*s,0,-2.96,15.77,6.29,C.bone,M.rock,5.76,9);
      m.post(11.13*s,0,15.36,16.63,6.38,C.sand,M.rock);
      for(let j=0;j<9;j++){
        const f=m.at(11.13*s,16.61,0,TAU*j/9);
        f.box(0,1.03,5.31,2.31,2.27,1.49,C.ivory,M.rock);
      }
    }
    m.box(0,13.43,-2.09,22.37,7.51,6.41,C.bone,M.rock);
    m.box(0,17.73,-2.11,17.41,1.31,6.13,C.sand,M.rock);
    const grid=m.at(0,-.46,1.43).act(p=>[0,9.67*ease(p,.07,.614),0]);
    for(let j=-5;j<=5;j++){
      const x=j*1.21;
      grid.post(x,0,.76,10.37,.19,C.iron);
      grid.post(x,0,0,1.16,.031,C.steel,M.metal,.29);
    }
    for(let i=0;i<5;i++){
      const bar=grid.at(0,1.99*i+1.71,.17);
      bar.box(0,0,0,13.41,.39,.39,C.iron,M.metal);
      if(m.mid)for(let j=-4;j<=4;j++)bar.line([j*1.21,0,.19],[j*1.21,0,.31],.13,C.cane,M.metal,.087);
    }
    for(let j=-1;j<=1;j++) {
      const x=j*5.46;
      m.line([x,21.21,1.76],[x,17.01,1.76],.43,C.iron);
      const drum=m.at(x,21.37,2.11).act(p=>[0,0,0,0,0,-5.66*ease(p,.07,.614)]);
      ropeDrum(drum,1.71,1.43);
      m.rig([x,21.41,1.31],grid,[x,10.36,.01],.121,C.cane);
    }
    for(const s of both)splash(m.at(3.43*s,0,1.64),.134,4.37,2.16,.483);
  });
  scene("garda","flock",shore(23.3,29.3),m=>{
    m.rock(0,-2.33,-3.21,14.61,6.43,10.31,C.bone);
    m.post(0,-6.43,2.76,22.81,8.16,C.bone,M.rock,7.17,10);
    for(let j=0;j<10;j++){
      const face=m.at(0,0,-6.43,TAU*j/10);
      face.box(0,16.11,7.13,2.11,4.67,.71,C.ink,M.glass);
      face.box(0,23.71,6.67,2.37,2.43,1.53,C.sand,M.rock);
      for(const d of both)face.tri([1.13*d,24.87,7.41],[.97*d,26.61,7.41],[.01*d,24.81,7.41],C.sand,M.rock);
    }
    for(let j=-1;j<=1;j++){
      const root=m.at(0,0,-6.43,.31*j);
      const group=root.act(p=>{
        const u=ease(p,.074+.047*j,.627+.123*j);
        return [j*4.83*u,15.31+4.41*u+2.14*sin(u*TAU+j),.39+18.74*u,.33*j,-.39*cos(PI*u),.36*j*u];
      });
      flock(group,1.49,0x899eaf,C.ink,39+j*4);
    }
  });

  // 70. Droplets at the apex of the landmark jet share its pressure
  // curve. The local rainbow forms over a lower, separate bank of mist.
  function lemanHead(p,w) {
    return [4,4+126*(.81+.19*show(p,w,0,1/2.4)),0];
  }
  // On the two shorter courses the fountain and ski jump both face the
  // final straight. The inside bend shows only the back of their bases.
  const lakeFinish=t=>!t.reverse&&(t.difficulty==="novice"||t.difficulty==="rookie");
  scene("leman","fountain",hero("leman",{aim:44,height:154,path:lemanHead,
    finish:lakeFinish,lead:t=>lakeFinish(t)?124:t.difficulty==="legend"?(t.reverse?392:520):
      t.reverse&&t.difficulty==="pro"?340:undefined}),m=>{
    const f=m.act(),q=m.rng(840);
    for(let i=0;i<m.n(32,19,10);i++){
      const a=i*2.39,d=q(1.11,4.91);
      f.fleck(d*cos(a),q(-2.51,2.14),d*sin(a),q(.17,.61),q(.67,2.04),C.foam,M.spray);
    }
    for(let j=0;j<4;j++) {
      const curtain=f.act((p,w,r,t,water)=>{
        const u=clamp((p-.114-.093*j)/.567),k=pulse(u,0,1)*w;
        const [x,z]=m.wind(water,7.37*u);
        return [x,-29.47*u*u,z,.56*u,0,0,u*k,k,u*k];
      });
      for(let i=0;i<m.n(41,28,13);i++){
        const a=i*2.39,d=q(4.79,18.41);
        curtain.fleck(d*cos(a),q(-9.13,13.61),d*sin(a),q(.29,.93),q(.73,3.43),C.foam,M.spray);
      }
    }
    for(const s of both) {
      const stream=m.at(-5,3.43,.17).act((p,w)=>{
        const u=show(p,w,.076,.455);
        return [0,0,0,0,0,0,u,u,u];
      });
      jet(stream,14.61*s,-4.26,19.37,29.67,.67,.087);
      splash(m.at(-5+14.61*s,0,19.37),.455,7.67,8.36,.989);
    }
  });
  scene("leman","rainbow",sea(27.1,29.1,{aim:14}),m=>{
    for(const s of both) {
      const tower=m.at(18.63*s,0,-1.13);
      tower.post(0,0,-2.61,2.43,4.14,C.rock,M.rock);
      tower.post(0,0,2.11,4.41,1.43,C.iron);
      fountain(tower.at(0,4.41,0),12.71,.41,4.43,.029,.264);
      plume(tower.at(0,3.71,.07),15.43,3.63,C.foam,.151,.79);
    }
    const colors=[0xf55043,0xff8829,C.honey,0x55cc7c,0x45c0ed,0x5168d1,0x9367c7];
    const bands=21;
    for(let j=0;j<3;j++){
      const segment=m.act((p,w)=>{
        const u=show(p,w,.183+.054*j,.417+.074*j);
        return [0,1.71,0,0,0,0,1,u,1];
      });
      for(let i=0;i<7;i++){
        const pt=(a,r)=>[r*cos(PI*a/bands),r*sin(PI*a/bands),3.42*sin(PI*a/bands)];
        const r=22.61-i*.691;
        for(let k=0;k<7;k++){
          const n=k+7*j;
          segment.quad(pt(n,r),pt(n+1,r),pt(n+1,r-.73),pt(n,r-.73),colors[i],M.veil);
        }
      }
    }
  });

  // 86. Snow released from the timber in-run strikes the side pool
  // before the skier comes off the shorter training jump by the lake.
  function skiTrack(u) {
    return [-24+68*u,5+51*(1-u)**2.1+3.61*u**8];
  }
  scene("bariloche","snow",hero("bariloche",{aim:21,radius:55,
    finish:lakeFinish,lead:t=>lakeFinish(t)?149:undefined}),m=>{
    for(const side of both) {
      const q=m.rng(579+side);
      const slide=m.act((p,w)=>{
        const u=clamp((ease(p)-(side<0?.12:0))/.82);
        const [x,y]=skiTrack(u*u),fall=11*clamp((u-.79)/.21)**2;
        const size=w*pulse(u,.019,.993);
        return [x,y+1.79-fall,side*(7.61+fall*.38),u,0,0,size];
      });
      for(let j=0;j<m.n(54,34,21);j++){
        const x=q(-4.33,4.31),z=q(-1.61,1.61),h=q(.24,1.13);
        slide.fleck(x,q(-.61,3.91),z,.46*h,h,C.paper,M.snow);
      }
      const at=side<0?.92:.8;
      const dust=m.at(40.61,0,side*12.33).act(p=>{
        const u=clamp((p-at+.137)/.21);
        return [2.91*u,1.73*u+2.01*sin(PI*u),0,.41*u,0,0,pulse(u,0,1)];
      });
      for(let j=0;j<m.n(24,16,9);j++)dust.fleck(q(-3.43,3.91),q(0,4.71),q(-2.41,2.61),
        q(.17,.43),q(.31,.67),C.paper,M.snow);
      splash(m.at(43.11,0,side*11.74),at,5.63,7.33,1);
    }
  });

  // In-run and flight meet with continuous slope and horizontal speed.
  // Choose the initial vertical velocity for the measured travel time
  // back to the lake, then flatten the ski tips into the run-out.
  const jump={
    time:4.7,leave:.43,land:.869,x:-9.71,y:9.81,vx:15.47,gravity:9.81
  };
  const flightTime=(jump.land-jump.leave)*jump.time;
  const vy=(.5*jump.gravity*flightTime**2-jump.y)/flightTime;
  const slope=vy/jump.vx;
  const inrun=jump.time*jump.leave*jump.vx/2;
  const lipY=d=>jump.y+slope*d+.0696*d*d;
  function skiPass(p) {
    if(p<jump.leave) {
      const x=inrun*((p/jump.leave)**2-1);
      return [jump.x+x,lipY(x),0,PI/2,-atan2(slope+.1392*x,1)];
    }
    const age=(p-jump.leave)*jump.time,u=clamp(age/flightTime);
    const y=jump.y+vy*u*flightTime-.5*jump.gravity*(u*flightTime)**2;
    const pitch=-atan2(vy-jump.gravity*u*flightTime,jump.vx);
    const settle=ease(p,jump.land-.16,jump.land);
    return [jump.x+jump.vx*age,y,0,PI/2,pitch*(1-settle),.113*sin(PI*u)];
  }
  scene("bariloche","skier",sea(37.8,27.3,{aim:11,path:skiPass}),m=>{
    const n=m.n(29,19,12);
    for(const side of both) {
      const pt=(i,z,h=0)=>{
        const d=inrun*(i/n-1);
        return [jump.x+d,lipY(d)+h,z];
      };
      for(let i=0;i<n;i++){
        m.quad(pt(i,0),pt(i,3.47*side),pt(i+1,3.47*side),pt(i+1,0),C.paper,M.snow);
        m.quad(pt(i,3.47*side),pt(i,3.47*side,-.84),pt(i+1,3.47*side,-.84),
          pt(i+1,3.47*side),C.terra,M.wood);
      }
      for(let j=0;j<=4;j++){
        const [x,y,z]=pt(j*n/4,2.81*side);
        m.post(x,z,-2.61,y-.31,.29,C.cedar,M.wood);
        if(j<4)m.line([x,.11,z],pt((j+1)*n/4,z,-.11),.19,C.oak,M.wood);
      }
      m.line(pt(n,3.31*side),pt(n,3.31*side,2.81),.093,C.steel);
      m.tri(pt(n,3.31*side,2.74),pt(n,3.31*side,1.69),pt(n-2,3.31*side,2.03),C.scarlet,M.flag);
    }
    const f=m.float(skiPass,p=>ease(p,jump.land-.043,jump.land));
    for(const s of both){
      const ski=f.at(.31*s,.071,0);
      ski.box(0,0,0,.19,.093,2.63,C.amber,M.paint);
      ski.line([0,0,1.27],[0,.13,1.51],.074,C.scarlet);
      ski.box(0,.091,.11,.21,.11,.34,C.navy,M.paint);
    }
    const athlete=f.at(0,.19,0);
    athlete.person(C.scarlet,{cap:C.amber,lean:.29,crouch:.34,feet:[[-.31,.071,.11],[.31,.071,.11]],
      hands:[[-.34,.83,-.31],[.34,.83,-.31]],pants:C.lapis});
    const shadow=m.float(p=>{
      const [x]=skiPass(p),size=ease(p,.37,.474)*(1-ease(p,.84,.91));
      return [x,.077,.16,0,0,0,size];
    });
    shadow.orb(0,0,0,1.56,.034,.51,C.ink,M.veil);
    splash(m.at(jump.x+flightTime*jump.vx,0,0),jump.land,5.31,3.21,1);
  });

  // T19 · 10. The blowhole of the museum pool already throws a fan of
  // water. Lift the foam and mist on the same tilting axis. At distance
  // the core, droplets and two shoulders remain visible without the pipes.
  scene("whaling","spout",hero("whaling",{height:28,radius:28,draft:4.7,aim:12,
    lead:t=>t.reverse?undefined:({novice:172,rookie:204})[t.difficulty],
    path:p=>[-6,12.2*sin(PI*ease(p))**2,15]}),m=>{
    const f=m.act(p=>{
      const a=sin(PI*ease(p));
      return [-6,-1.23,15,0,0,.14*a,1,.014+.986*a*a,1];
    });
    const q=m.rng(744);
    f.turn([[0,.32,C.foam],[6.36,.62,C.spray],[11.27,1.43,C.ice],[15,2.1,C.paper]],
      f.n(9,7,5),M.spray);
    for(const s of both) {
      curve(f,m.n(13,9,6),u=>[s*5.61*u*u,14*u*(2.08-u),.38*sin(PI*u)],.19,.54,C.spray,M.falls,5);
      const plume=f.act((p,w,r,t,water)=>{
        const u=(p-.24*s)*2.1,q=u-Math.floor(u),k=sin(PI*q)**.41;
        const [dx,dz]=m.wind(water,2.26*q);
        return [s*(2.01+2.42*q)+dx,12.67+6.46*q,dz,s*q,0,.14*s,k];
      });
      for(let j=0;j<m.n(78,39,23);j++) {
        const a=j*2.39,d=q(.16,3.8);
        plume.fleck(d*cos(a),q(-4.37,4.71),d*sin(a),q(.17,.61),q(.61,2.47),
          j%2?C.ice:C.foam,j%3?M.spray:M.falls);
      }
    }
    plume(f.at(0,8.36,0),14,4.09,C.spray,.171,.61);
    // The longer side of the fan curls back into the pool alongside
    // the tail. On the shallow approach the main column is seen nearly
    // end-on. These falling strands lead the eye along the pontoon.
    const fan=f.act(p=>{
      const k=sin(PI*ease(p));
      return [0,0,0,0,0,0,k,1,k];
    });
    for(let i=0;i<m.n(4,3,2);i++){
      const strand=u=>[(20.64-i*1.63)*u,4*(12.67-.673*i)*u*(1-u)-2.17*u,
        (i%2?-1:1)*(.73+.51*i)*u*u];
      curve(fan,m.n(17,12,8),strand,.216,.134,i%2?C.ice:C.spray,M.falls,5);
      for(let j=0;j<m.n(23,11,5);j++){
        const [x,y,z]=strand(q(.58,.982));
        fan.fleck(x+q(-.73,.69),y+q(-1.11,1.56),z+q(-.49,.44),q(.09,.31),q(.27,.91),C.foam);
      }
    }
    splash(m.at(-6,0,15),.137,7.36,4.47,.73);
    splash(m.at(12.37,0,15),.396,4.07,2.81,.861);
  });
  // The travelling sound and the returning droplets follow the whale from
  // the actual collection berth. Match its orbit through the water and its
  // free trajectory between the two intersections with the water surface.
  function breach(p,w,r,ctx){
    const t=20.94+4.7*p,d=t-22.72,rate=TAU/24.61;
    const a=ctx.phase+t*rate,h=2.71-4.905*d*d,k=clamp(h+5.93);
    return [23.65*sin(a),k<1?-5.43+.5*k*k:h,23.65*cos(a),a+PI/2,atan2(9.81*d*k,23.65*rate)];
  }
  scene("whaling","whale",companion("whaling","whale",{aim:4,path:breach}),m=>{
    const q=m.rng(417);
    for(const [j,off] of [-.79,.766].entries()){
      const strike=(1.78+off)/4.7;
      const [x,,z,a]=breach(strike,1,false,m.ctx);
      const site=m.at(x,0,z,a);
      splash(site,strike,8.17,j?7.46:3.93,j?.943:.457);
      // The leading edge of each displaced sheet curls away from the
      // chest. The lower edge sinks as it spreads. Keep the two raised
      // lips in the same moving groups as their falling drops.
      for(const s of both){
        const droplets=site.float((p,w,r)=>{
          const u=clamp((p-strike)/(j?.414:.241)),k=sin(PI*u)**.47*w*(j?1:.87);
          return [s*(1.16+4.29*u),.79*k+(r?.83:j?2.41:1.79)*sin(PI*u),2.44*u,
            s*.21*u,0,-.43*s*u,k];
        });
        const n=m.n(13,9,6);
        const curl=(i,row)=>{
          const v=i/n,edge=sin(PI*v),lip=.25+.92*edge+.23*cos(i*2.7+j);
          const x=[-.37,.32,1.08,.96][row]-.81*(1-edge);
          const y=[-4.32,-1.23,.87*lip,lip][row]-1.13*(1-edge);
          return [s*x,y,6.17*(v-.5)];
        };
        for(let i=0;i<n;i++)for(let row=0;row<3;row++){
          if(row===2&&(i+2*j)%5===0)continue;
          droplets.quad(curl(i,row),curl(i+1,row),curl(i+1,row+1),curl(i,row+1),
            [C.surge,C.spray,C.foam][row],row===1?M.spray:M.falls);
        }
        for(let i=0;i<m.n(33,18,10);i++){
          const d=q(.81,3.21);
          droplets.fleck(q(-1.43,1.69),q(-.73,2.34),q(-2.41,1.81),d*.089,d,
            i%3?C.ice:C.foam,M.spray);
        }
      }
    }
    // A series of light wet streaks on the flanks follows body pitch.
    // These are always submerged or hidden outside the instant of breach.
    const back=m.float((p,w,r)=>{
      const sample=breach(p,w,r,m.ctx);
      const k=ease(p,.174,.241)*(1-ease(p,.431,.543));
      return [...sample,0,k];
    });
    for(const s of both){
      for(let j=0;j<m.n(9,5,3);j++){
        const d=q(-1.34,.73);
        back.fleck(s*1.257,q(-.41,.33),d,.037,q(.23,.47),C.ice,M.spray);
      }
    }
  });

  // 16. The pontoon stands have eight independent blocks of supporters.
  // Arms and striped scarves share the same shoulder axis in each row.
  scene("stadium","crowd",sea(21.3,16.9,{aim:8}),m=>{
    const colors=[C.scarlet,C.honey,0x296ad4,C.paper];
    m.box(0,.14,0,35.81,3.43,13.43,C.navy,M.metal);
    for(let j=0;j<4;j++) {
      const row=m.at(0,1.83+1.23*j,4.86-2.94*j);
      row.box(0,-.24-.61*j,0,34.91,.54+1.24*j,3.11,C.paper,M.paint);
      row.box(0,.37,-1.11,34.13,.77,.21,C.navy,M.paint);
      for(const s of both)row.post(17.39*s,1.24,0,2.17,.087,C.steel);
    }
    for(const s of both) {
      const end=m.at(s*16.88,0,-5);
      end.post(0,0,1.73,14.61,.39,C.iron);
      end.box(-s*2.14,13.14,0,5.47,2.23,.57,C.navy,M.metal);
      for(let j=0;j<m.n(7,5,3);j++) {
        const x=-s*(.17+j*4.11/(m.n(7,5,3)-1));
        for(const y of [12.69,13.59])
          end.box(x,y,.37,.53,.64,.24,C.ivory,M.light);
      }
      end.line([0,8.09,.61],[0,2.31,11.43],.12,C.steel);
    }
    for(let i=0;i<8;i++){
      const group=m.at((i-3.5)*4.17,0,0);
      const hue=colors[i%4];
      for(let r=0;r<m.n(4,4,2);r++) {
        const y=1.83+1.23*r,z=4.83-2.94*r;
        const row=group.at(0,y+.87,z);
        const arms=(r%2||!m.mid)?row.act((p,w)=>{
          const lift=w*pulse(p,.014+.076*i,.42+.076*i);
          return [0,0,0,0,.24-1.68*lift];
        }):row;
        for(let k=0;k<m.n(4,3,2);k++){
          const x=(k+.5)*4/m.n(4,3,2)-2;
          const shirt=colors[(k+r+i)%4],skin=(k+i)%3?0xc98553:0x874c32;
          const body=group.at(x,y,z);
          body.turn([[0,.19,C.ink],[.34,.23,shirt],[.94,.314,shirt]],4,M.fabric,false);
          body.turn([[.89,.113,skin,0,.04],[1.13,.221,skin,0,.087],[1.25,.211,hue,0,.09],
            [1.43,.139,hue,0,.113]],m.n(6,4,3),M.matte);
          arms.box(x,.01,.98,.97,.29,.17,k%2?hue:C.paper,M.fabric);
          for(const d of both) {
            arms.rod([x+d*.21,0,0],[x+d*.39,-.06,.43],.091,.084,shirt,M.fabric,4);
            arms.rod([x+d*.39,-.06,.43],[x+d*.39,.01,.97],.079,.063,skin,M.matte,4);
          }
        }
      }
    }
  });

  function finishSalvo(p,w,r,ctx) {
    const [x,y,z,a]=ctx.along(0,0);
    const d=p<.371?-12.39:p<.617?12.39:0;
    return [x+cos(a)*d,y+(d?41.71:49.33),z-sin(a)*d];
  }
  scene("stadium","fireworks",sky(98,73.6,{aim:32,finish:true,station:0,lead:176,path:finishSalvo}),m=>{
    const [x,y,z,a]=m.ctx.along(0,0);
    const line=m.at(x,y+21.34,z,a);
    for(const [j,s] of [-1,1,0].entries()){
      const start=(s||1)*13.13;
      const color=[0xea163b,0x2454ff,C.honey][j];
      const tube=line.at(start,0,0);
      salvo(tube,[.226,.512,.733][j],[s*12.39-start,s?20.37:27.99,0],
        s?14.71:18.43,color,s?C.honey:C.scarlet,571+j,j===2?.26:.314);
    }
  });
  scene("stadium","breaker",sea(33.7,15.1,{aim:4.9,draft:5,lead:t=>t.reverse?154:144,
    side:-1,station:65,
    layout:t=>t.difficulty==="novice"||t.difficulty==="rookie"?{station:70}:null,
  }),m=>{
    crest(m.at(0,0,-11),47.81,9.43,13.61,28.83,.019,.919);
    crest(m.at(0,0,-14,.071),39.37,6.14,10.31,26.67,.17,1,0x3083a1);
    // Flat fans of spray run down the advancing lip and strike two marker
    // buoys. Each spar pitches over, trails a vortex, and rights itself.
    for(const d of both) {
      const point=m.at(9.11*d,0,.81);
      const spar=point.float(p=>{
        const u=pulse(p,.259,.713);
        return [0,3.87*u,3.61*u,0,.92*u,-.24*u*d];
      });
      spar.post(0,0,-1.17,1.14,1.13,C.scarlet,M.paint,.81);
      spar.post(0,0,.31,.76,.971,C.paper,M.paint,.873);
      spar.post(0,0,1.14,3.29,.21,C.steel);
      spar.post(0,0,3.11,3.43,.51,C.amber,M.light);
      splash(point,.398,5.91,4.23,.839);
    }
  });

  // 18. A light, fine-bowed sloop. The gooseneck is on the mast, so
  // swinging the boom through the wind never detaches the mainsail.
  function racingSloop(hull,hue,boom,crew) {
    const deck=hull.hull(11.87,3.54,1.08,1.31,hue);
    deck.post(0,1.31,.04,17.93,.137,C.iron,M.metal,.087);
    deck.at(0,.01,-.81).cabin(2.51,.91,4.36,C.paper);
    deck.box(0,1.06,-.73,1.09,.17,1.47,C.cane,M.wood);
    for(const s of both) {
      deck.line([s*1.63,.18,-1.47],[0,16.93,1.31],.036,C.steel,M.fabric);
      deck.line([s*1.63,.18,-.21],[0,11.31,1.31],.033,C.steel,M.fabric);
      deck.line([s*1.47,.76,-4.76],[s*1.36,.71,2.77],.037,C.steel);
      if(hull.mid)for(let i=0;i<5;i++)
        deck.post(s*(1.47-.029*i),-4.76+i*1.89,.03,.77,.037,C.steel);
    }
    const sail=deck.at(0,1.84,1.31).act(boom);
    const n=hull.n(10,6,4);
    const pt=(i,j)=>{
      const u=i/n,v=j/n;
      return [.081+.76*(1-v)*sin(PI*u),15.67*v+.34*u,-.15-6.49*u*(1-.921*v)];
    };
    sail.line([0,0,0],pt(n,0),.127,C.iron);
    for(let i=0;i<n;i++) {
      for(let j=0;j<n;j++)
        sail.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),j===1||j===n-1?hue:C.ivory,M.fabric);
      if(hull.mid&&i%2===0)sail.line(pt(0,i),pt(n,i),.033,C.steel,M.fabric);
    }
    if(hull.mid)deck.rig([0,.31,-4.41],sail,pt(n,0),.047,C.cane);
    if(crew){
      deck.at(-.73,.11,-4.39).person(C.amber,{cap:hue,hands:[[-.19,1.31,.44],[.26,1.31,.38]]});
      deck.at(1.34,.08,1.47,-.61).person(hue,{cap:C.ivory,crouch:.29});
    }
    return deck;
  }
  scene("spinnaker","spinnaker",sea(19,24,{aim:11,path:p=>{
    const f=ease(p,.31,.98);
    return [-4.26+7.61*f,0,-2.14+3.1*f,1.19,0,-.127*f];
  }}),m=>{
    const sloop=m.craft(11.87,3.54,1.31);
    sloop.wake(11.76,3.43,.31,.984);
    const deck=racingSloop(sloop,C.scarlet,p=>[0,0,0,.49+.41*ease(p,.31,.74)],true);
    // The clews spread under load after the head clears the forestay.
    const bag=deck.at(0,1.29,1.48).act((p,w)=>{
      const hoist=ease(p,.043,.643),fill=ease(p,.27,.711);
      return [0,0,0,.17*sin(PI*fill),0,0,.051+.949*fill,.036+.964*hoist,.389+.611*fill];
    });
    const point=(u,v)=>{
      const angle=(u-.5)*2.81;
      const span=.086+.921*(1-v)**.73+.39*sin(PI*v);
      const h=15.84*v+1.66*(1-v)*sin(PI*u);
      return [5.43*span*sin(angle),h,(1-v)*1.51+span*(1+4.41*cos(angle))];
    };
    const n=m.n(18,12,8),rows=m.n(16,10,7);
    for(let j=0;j<n;j++){
      const left=j/n,right=(j+1)/n;
      for(let i=0;i<rows;i++){
        const a=i/rows,b=(i+1)/rows;
        const c=j===0||j===n-1?C.navy:(i===1||i===rows-2)?C.paper:
          (left+.064*sin(TAU*a))<.32?C.scarlet:(right-.064*sin(TAU*a))>.68?0x2858df:C.honey;
        bag.quad(point(left,a),point(right,a),point(right,b),point(left,b),c,M.fabric);
      }
      if(m.mid&&j%3===0)curve(bag,7,v=>point(left,v),.032,.021,C.ivory,M.fabric,3);
    }
    for(const s of both)
      deck.rig([s*1.39,.26,-3.69],bag,point((s+1)*.5,0),.047,C.ivory);
    deck.rig([0,17.81,1.31],bag,point(.5,1),.064,C.steel);
  });
  // Each yacht follows the same parabolic tack with a time and lateral
  // offset. Yaw is the tangent. The mainsail crosses on the new heading.
  function changeTack(p,i){
    const u=ease(p,.042+.041*i,.977+.023*i);
    const f=2*u-1;
    return [14.61*f,0,i*11.87+5.73*f*f-2.84,atan2(14.61,11.46*f),0,-.19*f];
  }
  scene("spinnaker","tack",sea(32.4,23.91,{aim:9,path:p=>changeTack(p,0)}),m=>{
    for(const [j,i] of [-1,0,1].entries()){
      const hue=[C.lapis,C.berry,C.lagoon][j];
      const sloop=m.craft(11.87,3.54,1.31,p=>changeTack(p,i));
      sloop.wake(11.76,3.43,.082,.939);
      const deck=racingSloop(sloop,hue,p=>{
        const u=ease(p,.384+.079*i,.68+.073*i);
        return [0,0,0,-.77+1.54*u];
      },m.mid||!i);
      deck.line([0,.06,5.79],[0,16.94,1.31],.061,C.steel);
      deck.tri([0,.06,5.79],[0,16.94,1.31],[.33,.81,1.63],hue,M.fabric);
      deck.tri([0,.06,5.79],[.33,.81,1.63],[.21,.17,1.31],C.ivory,M.fabric);
    }
  });

  // 46. The marshal lowers a chequered flag with his outstretched arm.
  // Three downwind pennants echo the motion above the jury tender.
  scene("regatta","flag",sea(14.9,17.1,{aim:8}),m=>{
    const ship=m.craft(15.43,5.83,1.51,()=>[0,0,0,1.39]);
    const deck=ship.hull(15.43,5.83,1.89,1.51,C.navy);
    const roof=deck.at(0,0,-.64).cabin(4.41,3.03,7.36,C.paper,C.glass);
    roof.box(0,.23,0,4.84,.49,9.17,C.scarlet,M.paint);
    for(const s of both){
      roof.line([2.31*s,1.51,-4.37],[2.31*s,1.51,4.39],.071,C.ivory);
      for(let k=0;k<6;k++)roof.post(2.31*s,1.73*k-4.37,.47,1.53,.057,C.steel);
    }
    roof.post(0,-2.43,.36,9.33,.117,C.ivory);
    roof.line([-2.36,8.43,-2.43],[2.36,8.43,-2.43],.106,C.ivory);
    for(let i=-1;i<=1;i++) {
      const pennant=roof.at(2.31*i,8.39,-2.43).act(p=>{
        const a=p*.79+.12*i;
        return [0,0,0,.17+.39*sin(TAU*a),.21*sin(TAU*2.7*a)];
      });
      pennant.tri([0,0,0],[.03,-1.26,.11],[.84,-.24,-3.11],[C.honey,C.scarlet,C.cyan][i+1],M.flag);
    }
    const marshal=roof.at(-1.69,.49,2.31,-1.39);
    marshal.person(C.paper,{articulatedArms:true,cap:C.scarlet,spread:.24});
    marshal.line([-.19,1.39,0],[-.44,1.09,.09],.089,C.ivory,M.fabric);
    marshal.line([-.44,1.09,.09],[-.17,.93,.29],.074,0xb47551,M.matte);
    const arm=marshal.at(.19,1.39,0).act((p,w)=>{
      const u=show(p,w,.043,.314);
      return [0,0,0,-.236*u,0,.71-1.42*u+.217*sin(4*PI*u)];
    });
    arm.line([0,0,0],[.34,0,.02],.086,C.ivory,M.fabric);
    arm.line([.34,0,.02],[.64,.073,.11],.069,0xb47551,M.matte);
    arm.line([.31,-.27,.11],[3.56,3.03,.11],.063,C.oak,M.wood);
    const flag=arm.at(3.54,3.03,.11).act((p,w,r)=>{
      const u=show(p,w,.093,.423);
      return [0,0,0,-.33*u,.13*u,0,1,1,.61+.39*sin(TAU*p*3.4)];
    });
    const n=m.n(14,10,8);
    const pt=(i,j)=>{
      const x=4.36*i/n,v=2.57*j/6;
      return [.71*(x-v),-.71*(x+v),.32*sin(x*2.1-.39*v)+.49*x];
    };
    for(let i=0;i<n;i++)for(let j=0;j<6;j++)
      flag.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),
        (Math.floor(i*8/n)+j)%2?C.ink:C.paper,M.fabric);
  });
  function colorLaunch(p){
    const f=ease(p,.029,.943);
    return [-19.21+40.76*f,0,-5.11+9.62*f,1.339];
  }
  // The aft end of each twenty-metre ribbon rises further when the launch
  // pitches over a crest. Include the whole plume in the swept height.
  scene("regatta","colors",sea(34.1,21.3,{aim:6,path:colorLaunch}),m=>{
    const launch=m.craft(9.46,3.21,.76);
    const deck=launch.hull(9.46,3.21,.866,.76,C.scarlet);
    launch.wake(9.43,3.19,.03,.97);
    deck.at(0,.02,.46).cabin(2.47,1.59,3.43,C.ivory,C.glass);
    deck.at(0,.04,-1.77).person(C.amber,{crouch:.34});
    for(const i of [-1,0,1]){
      const hue=[0x1476ee,0xfffffb,0xef3342][i+1];
      deck.post(i*.86,-4.11,.03,1.12,.217,hue);
      deck.post(i*.86,-4.11,.96,1.21,.19,C.ink);
      const source=deck.at(i*.86,1.19,-4.11);
      const ribbon=source.act((p,w,r,t,water)=>{
        const k=show(p,w,.062,.61),[x,z]=source.wind(water,.141,0,t);
        return [0,0,0,-x,(-z+.063*sin(TAU*p))*k,0,k,k,k];
      });
      const n=m.n(26,16,10),sides=m.n(9,7,5);
      const pt=(j,k)=>{
        const v=j/n,a=k*TAU/sides+v*7.7;
        const d=(.131+1.46*v)*(.89+.203*sin(2*a+13*v)+.141*sin(3*a-v*19));
        return [d*cos(a)+i*v*3.93+v*sin(14*v),
          (5.71+2.31*i)*v+v*.39*sin(16*v)+d*sin(a),-20.19*v];
      };
      for(let j=0;j<n;j++){
        for(let k=0;k<sides;k++)ribbon.quad(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),
          tint(hue,.91+.11*cos(j+k)),M.veil);
        if(j>n*.44) {
          const d=j/n;
          ribbon.orb(...pt(j,j),.93*d,.91*d,1.74*d,hue,M.veil,m.n(7,5,4));
        }
      }
    }
  });

  // 82. The stunt kite flies against the approach. Its arched wing,
  // steering bridle and streamers all bank about the centre of pressure.
  function kitePass(p,w,r,ctx){
    const [x,y,z,a]=ctx.along(97-191*p,0);
    const k=show(p,w,0,.117)*(1-ease(p,.889,1));
    return [x,y+29.7+4.4*cos(TAU*p),z,a+PI,-.193-.151*sin(TAU*p),
      (r?.139:.366)*sin(2*TAU*p),k];
  }
  scene("dahab","kite",sky(157,43.2,{station:23,lead:87,path:kitePass}),m=>{
    const f=m.act(),n=m.n(18,12,8),rows=m.n(7,5,4);
    const pts=(u,v)=>{
      const a=1.24*u;
      return [10.26*sin(a)*(1-.11*v),4.77*(cos(a)-1)+1.13*sin(PI*v),
        2.71-2.69*u*u-(6.11-2.71*u*u)*v];
    };
    for(let i=0;i<n;i++){
      const left=2*i/n-1,right=left+2/n;
      for(let j=0;j<rows;j++){
        const a=j/rows,b=(j+1)/rows;
        const color=(i===0||i===n-1||j===rows-1)?C.navy:j===0?C.paper:
          Math.abs(left)<.29?C.scarlet:Math.abs(left)>.62?0xff9913:C.honey;
        f.quad(pts(left,a),pts(right,a),pts(right,b),pts(left,b),color,M.fabric);
      }
      f.line(pts(left,0),pts(right,0),.197,C.scarlet,M.fabric,.189);
      if(i%2===0)curve(f,rows,v=>pts(left,v),.094,.04,C.paper,M.fabric,4);
    }
    for(const s of both){
      const cleat=[s*2.83,-5.24,.13];
      for(const u of [.31,.73,1])f.line(pts(s*u,0),cleat,.041,C.navy,M.fabric);
      f.line(cleat,[s*.31,-7.11,-.47],.057,C.paper,M.fabric);
      const tail=f.at(...pts(s*.89,1)).act((p,w,r)=>{
        const lift=.081*sin(7*PI*p+s);
        return [0,0,0,s*.14+lift,lift,0];
      });
      const k=m.n(29,18,11);
      const flap=(i,j)=>{
        const u=i/k;
        return [s*(2.61*sin(u*7.14)+j*.391),-1.11*u+u*1.6*sin(u*12.61+s),-14.47*u];
      };
      for(let i=0;i<k;i++)
        tail.quad(flap(i,1),flap(i,-1),flap(i+1,-1),flap(i+1,1),
          i%6===0?C.ivory:s<0?C.scarlet:C.honey,M.fabric);
    }
  });

  // Mist drawn up from the breaking sea and the descending condensation
  // funnel meet part-way through the episode. Shape the upper bell and the
  // thin spray skirt separately, both transparent to the selected weather.
  scene("dahab","waterspout",sea(39.8,87.6,{aim:23}),m=>{
    const q=m.rng(490),h=72.1;
    const spindle=m.act((p,w,r,t,water)=>{
      const k=show(p,w,.054,.369)*(1-ease(p,.81,.983));
      const [x,z]=m.wind(water,5.61*p,1,t);
      return [x,h*(1-k),z,-TAU*p*(r?.267:.951),0,0,k,k,k];
    });
    const n=m.n(27,18,11),rows=m.n(23,16,11);
    function funnel(u,v,radius){
      const angle=TAU*(u+1.23*v);
      const d=(1.61+10.06*v**2.17+8.13*v**9+2.53*(1-v)**8)*radius*(1+.11*cos(5*angle-v*21));
      return [d*cos(angle)+4.67*sin(v*PI*1.73),v*h-.61,d*sin(angle)+2.19*sin(v*PI*2.39)];
    }
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
      const a=i/n,b=(i+1)/n,u=j/rows,v=(j+1)/rows;
      const color=mix(0xc9f0e9,0x344c65,.23+.39*u+.21*cos(i*TAU/n+u*13));
      spindle.quad(funnel(a,u,1),funnel(b,u,1),funnel(b,v,1),funnel(a,v,1),color,M.veil);
      if(i%3===0)spindle.quad(funnel(a,u,1.31),funnel(b,u,1.29),funnel(b,v,1.24),
        funnel(a,v,1.27),j%2?C.steel:C.ice,M.veil);
    }
    const bank=m.at(0,h,0).act((p,w,r,t,water)=>{
      const k=show(p,w,.013,.21)*(1-ease(p,.86,1));
      const [x,z]=m.wind(water,5.61*p,1,t);
      return [x,0,z,-p*(r?.31:1.41),0,0,k];
    });
    for(let i=0;i<m.n(26,16,9);i++){
      const a=i*2.39,r=q(2.81,18.3);
      bank.orb(r*cos(a),q(-2.87,2.7),r*sin(a),q(8.17,13.43),q(3.43,7.37),q(9.31,13.43),
        tint(0x536475,q(.81,1.31)),M.veil);
    }
    const whirl=m.float((p,w,r,t,water)=>{
      const k=show(p,w,.16,.413)*(1-ease(p,.677,.953));
      const [x,z]=m.wind(water,5.61*p,1,t);
      return [x,0,z,-TAU*p*(r?.713:2.41),0,0,k];
    });
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      const spiral=u=>[(.36+1.11*u)*10.13*cos(a+5.73*u),1.11-1.4*u,14*u*sin(a+5.73*u)];
      curve(whirl,m.n(19,12,8),spiral,.89,.074,j%2?C.foam:C.spray,M.falls,4);
      for(let i=0;i<m.n(39,23,11);i++){
        const u=q(.043,.889),[x,y,z]=spiral(u);
        whirl.fleck(x+q(-1.07,1.12),y+q(-.21,6.51)*(1-u),z+q(-.78,.71),q(.17,.61),q(.43,2.61),C.ivory,M.spray);
      }
    }
    splash(m,.19,16.3,9.37,.93);
  });

  // T20 · 43. Three flocks lift from the rim of a tiered nesting ledge.
  // Leave the eggs behind and stagger the beats as the lines fan apart.
  scene("gulls","flock",sea(31.3,36,{aim:14}),m=>{
    for(const i of [-1,0,1]){
      const shelf=m.at(i*7.61,0,-8.67),h=8.61+2.36*i;
      shelf.turn([[-3.61,5.63,C.slate],[1.37,5.67,0x787581],[h-.66,4.76,C.bone],
        [h,4.31,C.ivory]],m.n(11,8,6),M.rock,false);
      for(const d of both) {
        const nest=shelf.at(1.47*d,h,-1.47*d);
        nest.ring(0,.27,0,1.31,1.09,.29,C.oak,M.wood,true);
        nest.ring(0,.47,0,1.37,1.17,.23,C.cane,M.wood,true);
        for(let j=0;j<m.n(4,3,2);j++) {
          const a=j*2.39;
          nest.orb(.47*cos(a),.33,.47*sin(a),.29,.43,.27,j%2?C.ivory:0x9cd6d8,M.matte,6);
        }
      }
      const birds=m.act(p=>{
        const u=ease(p,.093+.073*i,.827+.084*i);
        const air=u**.79;
        return [i*(7.61+6.46*u),h+.67+16.81*air+1.31*sin(TAU*u),-8.67+24.93*u,
          i*u*.44,-.38*sin(PI*u),i*.27*sin(PI*u)];
      });
      flock(birds,2.1,i?C.paper:C.ivory,0x364459,39+i*5);
    }
    const leader=m.act(p=>{
      const u=ease(p,.062,.759);
      return [2.26+5.73*sin(PI*u),8.94+17.61*u,-9.41+28.13*u,.41*cos(PI*u),
        -.47*sin(PI*u),.47*sin(TAU*u)];
    });
    wings(leader,C.ivory,C.ink,3.94,15,true);
  });

  // One of the smaller islands drifts across the open reach. Its taper and
  // its soft water contact share one outline, including the pointed beak.
  function flyingCrag(p,w,r,ctx){
    const u=ease(p,.033,.914);
    const [x,y,z,a]=ctx.along(0,23.41-46.82*u);
    return [x,y+22.71+3.68*sin(PI*u),z,a+.39*sin(PI*u)];
  }
  scene("gulls","shadow",sky(96.7,53.27,{station:78,aim:19,draft:3,
    lead:t=>t.reverse?176:138,path:flyingCrag}),m=>{
    const f=m.act(),n=m.n(22,16,10);
    const point=(i,h,k)=>{
      const a=i*TAU/n,d=1+.113*cos(5*a)+.074*sin(3*a);
      return [12.73*d*k*cos(a),h,9.37*d*k*sin(a)];
    };
    const bands=[[0,.09,C.cane],[3.17,.39,0x736582],[8.93,1,0x8b849a],
      [11.84,.951,C.bone],[12.33,.893,C.fern]];
    for(let i=0;i<n;i++){
      for(let j=0;j<bands.length-1;j++){
        const [h,k,c]=bands[j],[h2,k2]=bands[j+1];
        f.quad(point(i,h,k),point(i+1,h,k),point(i+1,h2,k2),point(i,h2,k2),c,M.rock);
      }
      f.tri(point(i+1,0,.09),point(i,0,.09),[0,-.69,0],C.cane,M.rock);
      f.tri(point(i,12.33,.893),point(i+1,12.33,.893),[0,12.39,0],C.fern,M.leaf);
    }
    for(const [x,z,height] of [[-5.67,1.86,8.73],[4.92,-1.61,11.31],[.73,-3.62,6.17]])
      pine(f.at(x,12.36,z),height,0x4c7550);
    f.ring(0,13.07,2.39,3.87,2.79,.673,C.cedar,M.wood,true);
    for(let i=-1;i<=1;i++)f.orb(i*1.41,13.76,2.36+.67*cos(3*i),.89,1.43,.93,C.ivory,M.matte);
    for(let j=0;j<3;j++){
      const penumbra=m.float((p,w,r)=>{
        const [x,,z,a]=flyingCrag(p,w,r,m.ctx);
        const k=(.89+.081*j)*show(p,w,.083,.32)*(1-ease(p,.713,.939));
        return [x-2.37,.092+.041*j,z+1.39,a,0,0,k];
      });
      for(let i=0;i<n;i++)penumbra.tri(point(i,0,1),point(i+1,0,1),[0,.043,0],0x080f23,M.veil);
    }
  });

  // 45. Two physical spheres produce the partial and total phases from
  // either direction. A fine, uneven corona appears during totality.
  function eclipse(p,w,r,ctx){
    const [x,y,z,a]=ctx.along(0,0);
    return [x,y+34.61,z,a];
  }
  scene("moon","eclipse",sky(98.4,57.86,{station:29,lead:169,aim:31,path:eclipse}),m=>{
    const [x,y,z,yaw]=m.ctx.path(0,0,false);
    const sun=m.at(x,y,z,yaw),n=m.n(53,34,21);
    sun.orb(0,0,0,11.84,11.84,11.84,0xffe6a1,M.light,n);
    const moon=sun.act((p,w)=>{
      const u=show(p,w,.067,.473)*(1-ease(p,.523,.958));
      return [25.37*(1-u),.61*sin(PI*u),.23*sin(TAU*u),.49*u,0,0,
        (.89+.143*u)*ease(u,.07,.217)];
    });
    moon.orb(0,0,0,11.97,11.97,11.97,0x10253c,M.matte,n);
    const glow=sun.act((p,w,r)=>{
      const u=ease(p,.173,.461)*(1-ease(p,.533,.833));
      return [0,0,0,0,0,.29*u,1,1,.047+.953*u];
    });
    glow.ring(0,0,0,12.67,12.67,.43,0xf6fff4,M.light);
    const q=m.rng(538);
    const ring=(i,d,k)=>[d*cos(i*TAU/n),d*sin(i*TAU/n),k];
    for(let i=0;i<n;i++){
      const c=i%4?0x9aeaf5:0xffe3a9;
      const tip=ring(i+.63,q(15.21,21.13),q(-5.71,5.71));
      glow.tri(ring(i,12.13,0),tip,ring(i+1,12.13,0),c,M.veil);
      if(m.mid)glow.line(ring(i,12.49,0),ring(i+.14,q(13.71,15.77),0),.087,c,M.light,.037);
    }
    const penumbra=sun.act(p=>{
      const u=ease(p,.129,.428)*(1-ease(p,.631,.881));
      return [0,0,0,0,0,0,u];
    });
    penumbra.orb(0,0,0,15.46,15.46,15.46,0x356a9b,M.veil,n);
  });
  // Each clump of plankton lights up when the disturbance passes, then
  // dies away. Match the top of each segment to the moving surface.
  function glowTrail(u,c) {
    return [c.forward*(26.61*u-13.31),.127,c.lane+3.41*sin(u*TAU*1.37)];
  }
  scene("moon","plankton",bed(22.31,4.31,{height:3.64,aim:.4,lead:63,station:82,
    path:(p,w,r,c)=>glowTrail(clamp(p/.741),c)}),m=>{
    const q=m.rng(193),steps=12;
    for(let i=0;i<steps;i++){
      const b=i/steps,t=.74*b;
      const [x,,z]=glowTrail(b,m.ctx);
      const bloom=m.float((p,w,r)=>{
        const u=clamp((p-t)/.344),k=sin(PI*u)**.47*w;
        return [x,.137-.31*u,z,0,0,0,k,k,k];
      });
      for(const s of both) {
        const hue=s<0?0x49ffe4:0x55beff;
        const pt=(j,d)=>{
          const u=j/6/steps+b;
          const [a,y,v]=glowTrail(u,m.ctx);
          return [a-x,y,v-z+s*(.57+d)];
        };
        for(let j=0;j<6;j++) {
          bloom.quad(pt(j,-.41),pt(j+1,-.41),pt(j+1,.63),pt(j,.63),hue,M.veil);
          if(m.mid)bloom.line(pt(j,0),pt(j+1,0),.087,hue,M.light);
        }
        for(let k=0;k<m.n(29,17,9);k++){
          const [a,,v]=pt(q(.17,5.97),q(-.97,1.41));
          bloom.fleck(a,q(-.43,.61),v,q(.031,.144),q(.041,.312),k%3?hue:C.ivory,M.light);
        }
      }
    }
  });

  // 50. The submerged seat is brought level with the royal dais. Its
  // hydraulic stem telescopes between the upper and lower concentric steps.
  const throneLift=(p,w)=>[0,-6.14+20.63*show(p,w,.132,.669),0];
  scene("crown","throne",sea(19.31,29.3,{aim:14,draft:7.81,lead:149,path:throneLift}),m=>{
    const gold=0xf5bd45,ruby=0xb5264b;
    const steps=m.n(18,12,9);
    for(let i=0;i<5;i++){
      const radius=15.41-i*1.21,h=.73*i;
      m.turn([[h-1.11,radius,0x325979],[h,radius,gold],[h+.42,radius,C.ivory]],
        steps,M.metal,false,false);
      for(let j=0;j<steps;j++){
        const a=j*TAU/steps,b=(j+1)*TAU/steps;
        const pt=(t,r)=>[r*cos(t),h+.42,r*sin(t)];
        m.quad(pt(a,radius),pt(b,radius),pt(b,radius-1.41),pt(a,radius-1.41),C.ivory,M.rock);
      }
    }
    const base=m.at(0,2.61,0).act((p,w)=>{
      const u=show(p,w,.32,.669);
      return [0,0,0,0,0,0,1,.017+.983*u,1];
    });
    base.post(0,0,0,11.93,2.68,C.navy,M.metal,2.34);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      base.post(2.51*sin(a),2.51*cos(a),0,11.93,.334,gold);
    }
    const seat=m.act();
    seat.post(0,0,-1.03,0,6.83,gold,M.metal,7.56);
    seat.box(0,2.41,0,7.46,4.81,5.51,gold,M.metal);
    seat.box(0,4.61,.43,7.13,1.14,5.47,ruby,M.fabric);
    seat.box(0,7.61,-2.61,7.13,7.24,1.37,gold,M.metal);
    seat.box(0,7.67,-1.89,6.26,6.63,.67,ruby,M.fabric);
    seat.orb(0,10.36,-2.61,3.98,2.71,1.13,gold,M.metal);
    rosette(seat.at(0,10.71,-1.19),1.83,C.ivory,9);
    for(const d of both){
      seat.post(3.43*d,-2.26,3.67,11.37,.314,C.cane);
      facets(seat,3.43*d,11.17,-2.26,1.37,.631,ruby,M.glass);
      seat.post(3.24*d,2.31,4.63,6.46,.354,gold);
      seat.line([3.24*d,6.31,2.61],[3.24*d,6.31,-2.19],.561,gold,M.metal);
      seat.orb(3.24*d,6.31,2.79,.61,.61,.61,ruby,M.glass);
      const spray=m.at(7.43*d,0,.89);
      splash(spray,.293,6.31,7.63,.716);
      const sheet=seat.at(6.76*d,.06,0,d*PI/2).act((p,w)=>{
        const u=pulse(p,.293,.699);
        const h=max(.06,throneLift(p,w)[1]);
        return [0,0,0,0,0,0,u,h*u,u];
      });
      spill(sheet,2.93,1.19,3.67);
    }
  });

  // Attach ten hinged leaves to the animated bezel on the palace itself.
  // The gold rim keeps the original azimuth and vertical extension.
  scene("crown","crown",hero("crown",{aim:36,path:()=>[0,39,0]}),m=>{
    const bezel=m.act((p,w)=>{
      const u=show(p,w,0,1/2.4);
      return [0,31,0,.42*u,0,0,1,.31+.69*u,1];
    });
    bezel.ring(0,1.21,0,19.41,19.41,.63,0xe5a34b,M.metal,true);
    for(let j=0;j<10;j++){
      const a=(j+.5)*TAU/10;
      const base=bezel.at(19.41*sin(a),1.23,19.41*cos(a),a);
      const leaf=base.act((p,w)=>{
        const u=show(p,w,.173,.459);
        return [0,0,0,-.116+.116*u,.087+.897*u];
      });
      const ring=[[0,3.11],[3.71,4.13],[7.89,2.63],[11.27,.23]];
      for(let i=1;i<ring.length;i++){
        const [y,a]=ring[i-1],[h,b]=ring[i];
        for(const s of both) {
          leaf.quad([0,y,.76],[s*a,y,0],[s*b,h,0],[0,h,.76],s<0?0xc57931:0xf7cb5f,M.metal);
          leaf.line([s*a,y,0],[s*b,h,0],.174,C.honey);
        }
      }
      leaf.orb(0,5.61,.93,1.73,2.71,.89,j%2?0xa82a5e:0x035698,M.glass);
      leaf.orb(0,11.19,.47,.671,.87,.61,C.honey,M.light);
    }
  });

  // 52. Twelve voussoirs follow a continuously bending centreline.
  // Each wedge stays rigid as the stacks become two quarter-circles.
  // The last stone descends only after both halves have taken their load.
  const archRadius=11.46,spring=15.06,wedgeAngle=PI/13;
  function voussoir(m,s,inner,outer,key=false){
    const phi=.49*wedgeAngle;
    const vertex=(d,k,z)=>[s*(d*cos(phi)-archRadius),k*d*sin(phi),z];
    for(const side of both) {
      const z=side*3.13;
      const color=key?C.honey:side>0?C.ivory:0xddcfd0;
      m.quad(vertex(inner,-1,z),vertex(outer,-1,z),vertex(outer,1,z),vertex(inner,1,z),color,M.rock);
      m.quad(vertex(inner,side,z),vertex(outer,side,z),vertex(outer,side,-z),vertex(inner,side,-z),
        0xb7afbe,M.rock);
      if(m.mid){
        const d=(inner+outer)/2;
        m.line(vertex(d-.61,-1,z+.021*side),vertex(d+.46,1,z+.023*side),.073,0xb9a3c6,M.rock);
      }
    }
    for(const d of [inner,outer])m.quad(vertex(d,-1,-3.13),vertex(d,-1,3.13),
      vertex(d,1,3.13),vertex(d,1,-3.13),key?C.cane:C.bone,M.rock);
  }
  scene("naxos","columns",sea(20.3,46.1,{aim:23,path:p=>[0,40.31-13.79*ease(p,.38,.589),0]}),m=>{
    for(const s of both){
      const column=m.at(s*archRadius,0,0);
      column.turn([[-3.61,5.11,C.slate],[1.94,5.71,C.ivory],[2.67,5.89,C.cane],
        [3.36,3.41,C.ivory],[13.61,2.73,C.ivory],[14.13,3.11,C.cane],[spring,3.54,C.ivory]],
        m.n(16,12,8),M.rock,false);
      for(let j=0;j<m.n(12,9,6);j++){
        const a=TAU*j/m.n(12,9,6);
        column.line([3.29*sin(a),3.29,3.29*cos(a)],[2.69*sin(a),13.56,2.69*cos(a)],.247,C.bone,M.rock,.184);
      }
      for(let j=0;j<6;j++){
        const theta=(j+.5)*wedgeAngle;
        const wedge=m.act(p=>{
          const bend=ease(p,.093,.533),radius=archRadius+2.39*(1-bend);
          const angle=theta*bend;
          const dx=bend>0?radius*(cos(angle)-1)/bend:0;
          const dy=bend>0?radius*sin(angle)/bend:radius*theta;
          return [s*(archRadius+dx),spring+dy,0,0,0,s*angle];
        });
        voussoir(wedge,s,9.34,13.68);
      }
    }
    const key=m.act();
    const stone=key.act(()=>[0,0,0,0,0,PI/2]);
    voussoir(stone,1,8.86,14.61,true);
    rosette(key.at(0,.27,3.31),1.39,C.paper,12);
  });
  scene("naxos","ray",hero("naxos",{aim:31,path:()=>[0,33,0]}),m=>{
    const disc=m.act((p,w,r,t)=>[0,33,0,0,0,t*.14+.94*show(p,w,0,1/2.4)]);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      for(const s of both)disc.orb(11.04*cos(a),11.04*sin(a),.67*s,.43,.43,.47,C.ivory,M.light);
    }
    for(const d of both) {
      const source=m.at(0,33,2.01*d);
      const beam=source.act((p,w)=>{
        const k=show(p,w,.083,.249)*(1-ease(p,.739,.917));
        return [0,0,0,0,0,0,k];
      });
      const tip=[7.71*d,-33,29.39*d];
      beam.line([0,0,0],tip,1.89,C.honey,M.veil,4.76);
      beam.line([0,0,0],tip,.296,C.ivory,M.light,.47);
      beam.orb(0,0,0,4.73,4.73,4.27,C.honey,M.veil);
      const halo=m.at(tip[0],.31,d*31.4).act(p=>{
        const k=pulse(p,.249,.769);
        return [0,0,0,p*1.61,0,0,k];
      });
      halo.ring(0,0,0,4.87,4.87,.31,C.honey,M.light,true);
      for(let i=0;i<12;i++){
        const a=TAU*i/12;
        halo.fleck(4.31*cos(a),.63,4.31*sin(a),.24,1.13,C.ivory,M.light);
      }
    }
  });

  // 93. The sculpted eyelids, cheek scales and wet jaw must be carried
  // by the original turtle. Keep the slow breathing phase on the rock.
  function turtleRoll(p,w,t=0){return .11+.43*show(p,w,0,1/2.4)+.036*sin(.61*t);}
  // The head is best seen across the previous bay. At the alignment of
  // the monument itself, the next headland already screens the paddles.
  scene("seychelles","turtle",hero("seychelles",{aim:12,
    lead:t=>t.reverse?min(t.length*.26,562):t.length*.6-52,
    path:(p,w)=>{
      const a=turtleRoll(p,w);
      return [22+16*cos(a)-4*sin(a),4+16*sin(a)+4*cos(a),14];
    }
  }),m=>{
    const head=m.act((p,w,r,t)=>[22,4,11,0,0,turtleRoll(p,w,t)]);
    for(const d of both) {
      const eye=head.at(16.61,5.03,3+d*7.31);
      eye.orb(.39,.46,d*.836,.344,.321,.117,C.ivory,M.light);
      const lid=eye.act((p,w)=>{
        const h=1-.91*show(p,w,.047,.317);
        return [0,1.31*(1-h),0,0,0,0,1,h,1];
      });
      lid.orb(-.131,.11,d*.21,1.74,1.68,1.11,0x7b895b,M.rock);
      head.line([7,3.89,2+d*4.74],[13,7.31,3+d*5.31],.23,0xa8ae7e,M.rock);
      for(let j=0;j<5;j++){
        const x=11.41+1.79*j;
        head.orb(x,1.76+.31*sin(j),3+d*(6.13+1.2*sin(PI*j/5)),.76,.39,.39,
          j%2?0x536d57:0xa8ae7e,M.rock,6);
      }
      const drops=head.at(19.47,.04,3+5.73*d).act(p=>{
        const t=clamp((p-.127)/.376),u=pulse(t,0,1);
        return [-3.61*t*t,-6.91*t*t,.61*d*t,0,0,-.69*t,u];
      });
      const q=m.rng(472+d);
      for(let j=0;j<m.n(34,21,11);j++)
        drops.fleck(q(-2,1.97),q(-2.41,1.17),q(-1.11,1.31),q(.061,.21),q(.51,1.37),
          j%2?C.ivory:C.ice,M.spray);
    }
    for(let j=0;j<3;j++){
      const x=12.67+j*2.39;
      head.orb(x,10.16-.213*j,3,.91,.29,1.73,0x9ea977,M.rock);
    }
  });
  scene("seychelles","runoff",hero("seychelles",{aim:4,
    lead:t=>t.reverse?min(t.length*.219,517):t.length*.6-(t.difficulty==="pro"?119:79),
    path:()=>[0,3.7,23.41]}),m=>{
    for(const x of both)for(const z of both) {
      const direction=atan2(.153*x,z),start=.107+.041*(x+z);
      const elbow=m.at(21*x,7.11,21*z,direction);
      const falls=elbow.act((p,w)=>{
        const u=show(p,w,start,start+.234)*(1-ease(p,.639,.917));
        return [0,0,0,0,0,0,u,u,u];
      });
      spill(falls,8.31,7.97,13.69);
      splash(m.at(23.07*x,0,34.53*z),start+.229,6.36,4.11,.907);
    }
  });
  SeaRace.sceneryKit.vignettes.seal();
})();
