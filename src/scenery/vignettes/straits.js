"use strict";

(()=>{
  const {scene,shore,sea,sky,companion,TAU,M,C,PI,sin,cos,min,max,atan2,hypot,
    ease,clamp,tint,mix,both,pulse,show,curve,splash,plume,
    cloudBank,transit,sash,gable,struck,airscrew,spill,flightBody}=SeaRace.sceneryKit.vignettes;

  // A curling bore with a thin lip, an aerated front and a long trailing
  // face. Its path follows the local water sample. The physical crossing
  // of a racing lane, where applicable, belongs to the water solver.
  function crest(m,width,height,depth,travel,start,end,paint=C.surge) {
    const wave=m.float((p,w,r)=>{
      const u=clamp((p-start)/(end-start));
      const size=sin(PI*u)**.73*w;
      return [0,-.078,travel*u,0,0,0,.47+.53*u,size,size];
    });
    const steps=m.n(13,9,6),n=m.n(31,19,12);
    const pt=(i,j)=>{
      const t=i/n,u=j/steps,v=TAU*t;
      const x=width*(t-.5);
      const h=height*(.18+.82*sin(PI*t)**.68)*(.91+.063*sin(v*4)+.04*cos(v*9));
      const front=sin(PI*u**1.87);
      const y=h*front-.34;
      const z=depth*(u+.19*front*front-1+.071*sin(t*PI)+.028*cos(4.73*v));
      return [x,y,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<steps;j++){
      const cap=j>=steps*.59&&j<steps*.84;
      wave.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),
        cap?C.foam:mix(paint,C.spray,j/steps),cap?M.spray:M.falls);
    }
    const q=m.rng(371);
    for(let i=0;i<n;i++) {
      const [x,y,z]=pt(i,.737*steps);
      for(let j=0;j<m.n(4,2,1);j++)wave.fleck(x+q(-.41,.4),y+height*q(.014,.196),
        z+q(-.63,1.31),q(.061,.247),q(.21,.684),C.foam,M.spray);
    }
  }

  // T11 · 05. The sill is set into a broken sandstone spur downstream
  // from the tall dam. Gate, first water and the moving bore have distinct
  // timings. The release runs toward the race, inside a reserved pocket.
  scene("canyon","flood",sea(26.9,32.4),m=>{
    for(const s of both) {
      const p=m.at(s*12.11,0,-8.18);
      p.rock(s*3.13,-3.43,-.32,7.44,25.61,8.26,0xa35933,M.rock);
      p.box(0,8.06,0,6.61,22.64,12.41,C.bone,M.rock);
      p.post(-s*2.7,.61,9.73,29.67,.67,C.iron);
      p.box(-s*2.7,27.29,.61,2.51,5.63,2.71,C.rust,M.metal);
      p.box(0,19.86,0,8.06,.97,13.43,C.slate,M.rock);
      for(let j=0;j<3;j++){
        p.line([0,5.42+4.33*j,5.41],[s*4.86,-1.69,9.89],.74,C.bone,M.rock);
        p.post(s*1.41,4.27,19.93,24.43,.144,C.steel);
      }
      p.post(s*1.41,4.27,24.39,25.11,.27,C.scarlet,M.light);
    }
    m.box(0,27.53,-7.56,21.64,1.31,1.37,C.iron,M.metal);
    const gate=m.at(0,1.13,-6.76).act((p,w)=>[0,10.26*show(p,w,.023,.386),0]);
    gate.box(0,5.71,0,17.74,13.78,1.24,0x59666e,M.metal);
    for(let j=0;j<4;j++)gate.box(0,j*3.66,.73,17.71,.66,.68,C.rust,M.metal);
    for(const s of both)gate.line([s*7.91,-.26,1.16],[0,11.31,1.16],.37,C.amber);
    const release=m.at(0,.41,-6.02).act((p,w)=>{
      const u=show(p,w,.084,.359);
      return [0,0,0,0,0,0,1,u,u];
    });
    spill(release.at(0,8.87,0),16.6,9.43,11.41,0x3e959f);
    crest(m.at(0,0,4.26),28.17,6.94,12.6,15.37,.237,.94,0x4a9fac);
    for(const s of both)splash(m.at(4.98*s,0,4.77),.26,8.18,7.19,.853);
  });
  scene("canyon","rockfall",companion("canyon","rockfall",{aim:9}),m=>{
    // The collection's ballistic falling stones use the same release
    // times. Mark their future contact points before they enter the water.
    const impact=Math.sqrt(16.36/4.91),n=m.n(7,5,3);
    for(let i=0;i<n;i++){
      const time=i*.44,hit=(time+impact)/4.7;
      const x=(i-3)*1.84+.4*impact,z=.53+3.46*impact;
      const shadow=m.float((p,w)=>{
        const advance=clamp(4*w)*ease(p,hit-.517,hit-.259);
        const size=(.71+.56*ease(p,hit-.27,hit))*advance*(1-ease(p,hit,hit+.04));
        return [x,.089,z,-.11*i,0,0,size];
      });
      shadow.orb(0,0,0,1.24,.043,.94,0x3d4744,M.veil,m.n(13,8,6));
      if(i%2===0)splash(m.at(x,0,z),hit,3.54,4.37,min(1,hit+.214));
    }
    // A fractured veneer drops out of the lip with the leading boulder.
    const strata=m.at(0,16.63,.93).act(p=>{
      const u=ease(p,.018,.261);
      return [0,-2.16*u,.72*u,0,.67*u,0,1,1-u,1-u];
    });
    for(let j=-3;j<=3;j++)strata.rock(j*2.18,-.21,0,1.41,2.31,.91,j%2?0xa35e2e:0xe0814d);
  });

  // 06. A narrow, wind-fed wall of lifted sand. The upper dust drifts
  // ahead of the saltating grains. This does not replace selected weather.
  function dust(m,reach,h,start,span,color) {
    const q=m.rng(810);
    for(let i=0;i<m.n(6,4,3);i++){
      const cloud=m.act((p,w,r,t,water)=>{
        const u=clamp((p-start-.036*i)/span),k=sin(PI*u)**.63*w;
        const [x,z]=m.wind(water,reach*(2*u-1),1,t);
        return [x,h*(.18+.33*u),z,(r?.33:1.41)*u,0,0,k,k,k];
      });
      for(let j=0;j<m.n(7,5,4);j++){
        const a=TAU*j/7;
        cloud.orb(.41*reach*cos(a),h*q(-.23,.17),.36*reach*sin(a),
          .46*reach,.26*h,.35*reach,tint(color,q(.77,1.09)),M.veil,7);
      }
      for(let j=0;j<m.n(94,59,28);j++){
        const x=reach*q(-.71,.61),y=h*q(-.31,.27),z=reach*q(-.53,.61),s=q(.081,.196);
        cloud.tri([x,y,z],[x+.31*s,y+.71*s,z+s],[x+2.67*s,y+.39*s,z],j%4?color:C.ivory,M.sand);
      }
    }
  }
  scene("dunes","sandstorm",sky(61,29,{aim:7,draft:6.8,lead:146}),m=>{
    cloudBank(m.at(0,0,9.41),23.31,48.33,0xc3894f);
    dust(m.at(-2.41,.33,18.43),18.94,24.87,.022,.764,0xe2b06d);
  });
  function adobe(m,x,y,z,height,base,shade=C.sand) {
    m.post(x,z,y,y+.11*height,1.34*base,shade,M.rock);
    m.post(x,z,y+.11*height,y+.87*height,base,shade,M.sand,.81*base);
    m.post(x,z,y+.82*height,y+.94*height,.91*base,C.cane,M.rock,1.34*base);
    m.post(x,z,y+.94*height,y+height,1.49*base,shade,M.rock);
  }
  scene("dunes","obelisk",shore(14.9,31.7),m=>{
    m.rock(0,-2.78,0,12.83,6.68,9.27,0xd18c45,M.sand);
    m.box(0,3.81,0,10.33,1.29,9.24,C.sand,M.rock);
    m.box(0,4.96,0,8.42,1.11,7.71,C.oak,M.rock);
    m.turn([[5.46,4.71,C.cane],[22.51,2.76,0xe4b765]],4,M.sand,false);
    m.post(0,0,22.39,23.18,2.89,C.honey,M.metal,2.89,4);
    for(let j=0;j<4;j++){
      const f=m.at(0,0,0,(j+.5)*PI/2);
      for(let i=0;i<5;i++){
        const z=3.21-.21*i,y=7.41+2.87*i;
        f.line([-.57,y,z],[.62,y+.04,z],.081,C.navy);
        f.line([0,y+.61,z-.06],[0,y-.63,z+.07],.112,C.terra);
        if(m.mid)f.ring(0,y+.64,z-.051,.29,.26,.061,C.navy);
      }
      const wing=f.at(0,23.11,2.11).act((p,w)=>[0,0,0,0,1.61*show(p,w,.066,.519)]);
      wing.tri([-2.14,0,0],[2.14,0,0],[0,5.77,-2.11],C.cane,M.metal);
      wing.line([-2.11,0,0],[0,5.77,-2.11],.109,C.terra);
      wing.line([2.11,0,0],[0,5.77,-2.11],.109,C.terra);
      const lamp=f.at(0,23.81,0).act((p,w)=>[0,0,0,.71*ease(p),0,0,show(p,w,.251,.51)]);
      lamp.line([0,0,0],[0,0,7.31],.32,C.honey,M.veil,1.26);
    }
    const light=m.act((p,w)=>[0,22.39+5.61*show(p,w,.138,.613),0]);
    light.post(0,0,-6.14,0,.37,C.cane);
    light.post(0,0,-1.69,-1.04,.47,C.terra,M.metal,.87);
    light.orb(0,0,0,1.36,1.36,1.36,0xffd675,M.light);
  });

  // 26. The salt shelf is made of stacked crystals. Nearer fragments
  // crumble in small groups, revealing pink strata under the white crust.
  scene("salt","salt",sea(18.9,21.1),m=>{
    const q=m.rng(961);
    for(let j=-3;j<=3;j++){
      const x=j*3.33,h=12.61+2.56*sin(j*2.19);
      const c=m.at(x,0,-1.29,q(-.48,.57));
      c.rock(0,-2.76,-1.73,3.56,h+3.19,5.99,0xda9da3,M.rock);
      c.box(0,h,-1.44,4.13,3.77,4.39,0xf5c1ca,M.ice);
      c.box(0,h+1.79,-1.44,4.44,.71,4.61,C.paper,M.snow);
      const start=.11+.041*j*j*.72;
      const fall=m.at(x,h,2.19).act(p=>{
        const u=clamp((p-start)/.41);
        return [1.73*sin(j*3.2)*u,-(h+1.21)*u*u,5.04*u,1.43*u,2.13*u,.41*u];
      });
      for(let i=0;i<m.n(14,9,5);i++){
        const a=q(.47,1.16);
        fall.at(q(-1.39,1.29),q(-1.14,1.57),q(-.82,.81),q(-.77,.47)).box(0,0,0,a,a,a,
          i%3?0xffeadf:0xf9bdc7,M.ice);
      }
    }
    for(let j=-1;j<=1;j++)splash(m.at(7.21*j,0,7.41),j===0?.479:.589,5.13,3.36,.97);
  });
  scene("salt","wash",sea(21.7,7.85),m=>{
    for(const s of both){
      m.rock(s*12.84,-2.36,1.66,6.43,5.26,7.14,0xefadb5,M.sand);
      m.rock(s*13.23,1.43,2.11,4.33,2.09,4.86,C.paper,M.snow);
    }
    const sand=m.act(p=>{
      const u=ease(p,.311,.763);
      return [-2.49*u,-.81*u,1.21+5.17*u,.127*u,0,0,1-u*.74,1-u*.73,1-u*.43];
    });
    sand.rock(0,-1.63,0,12.47,2.41,3.84,0xebbb85,M.sand);
    crest(m.at(0,0,-8.91),28.41,3.41,7.87,22.03,.026,.909,0x8bc4ce);
    for(const s of both)splash(m.at(s*8.46,0,.84),.321,5.89,2.17);
  });

  // 47. Five burners fire across the launch racks before a separate
  // balloon ascends. The high tethered balloons remain on the far ridge.
  function burner(m,k,start,end) {
    const flame=m.act((p,w,r)=>{
      const u=w*pulse(p,start,end)**.45*(r?.81:1+.16*sin(TAU*p*7));
      return [0,0,0,0,0,.041*cos(19*p),k*u];
    });
    flame.turn([[0,.39,0x66ccf2],[1.18,.61,0x46c9ff],[2.43,.97,0xff9832],
      [4.67,.61,0xff7121,.31],[6.51,.062,0xffcc46,-.18]],m.n(13,9,7),M.lava);
    flame.turn([[.11,.86,C.honey],[2.17,1.62,0xff761c],[6.9,.13,0xffac41]],m.n(11,8,6),M.veil);
  }
  scene("fiesta","flame",shore(20.7,17.92,{aim:8.6,
    path:p=>[-10.39+20.78*ease(p,.19,.741),6.43,0]}),m=>{
    m.rock(0,-3.04,0,17.43,5.66,11.31,0xc3743b,M.sand);
    m.box(0,2.14,0,30.77,1.26,12.43,C.cedar,M.wood);
    for(let i=0;i<m.n(31,19,11);i++){
      const step=30.77/m.n(31,19,11);
      m.box(-15.38+(i+.5)*step,2.79,0,step-.031,.133,12.37,i%2?C.oak:C.cane,M.wood);
    }
    let j=0;
    for(const i of [-1,0,1]){
      const frame=m.at(i*9.41,2.84,0);
      frame.box(0,.71,0,3.66,1.41,2.63,C.oak,M.wood);
      for(const s of both) {
        const face=frame.at(0,0,1.29*s);
        for(let l=0;l<5;l++)face.box(0,.213+l*.261,.043*s,3.67,.164,.081,C.cane,M.wood);
        face.box(0,1.39,.041*s,3.87,.26,.27,C.cedar,M.wood);
        for(const d of both) {
          face.line([1.66*d,1.39,.03*s],[1.41*d,3.11,-.47*s],.082,C.steel);
          if(m.mid)face.post(1.43*d,.087*s,.07,1.39,.091,C.cedar,M.wood);
        }
        frame.line([-1.41,3.11,.81*s],[1.41,3.11,.81*s],.103,C.steel);
        frame.line([1.41*s,3.11,-.81],[1.41*s,3.11,.81],.103,C.steel);
        frame.box(2.61*s,.14,.01,1.19,.33,1.11,C.terra,M.wood);
        frame.line([2.61*s,.29,0],[1.43*s,1.37,.11],.074,C.cane,M.fabric);
      }
      for(const d of i?both:[0]){
        const nozzle=frame.at(1.03*d,3.11,0),k=i?1:1.26;
        nozzle.post(0,0,-.39,.53,.44,C.iron,M.metal,.59);
        nozzle.post(0,0,.49,.59,.61,C.steel);
        nozzle.line([0,-.27,-.84],[0,-.27,.83],.089,C.iron);
        burner(nozzle.at(0,.61,0),k,.052+j*.127,.445+j*.127);
        j++;
      }
      const crew=frame.at(-2.41,.03,2.96,2.51);
      crew.person(C.lagoon,{cap:C.ivory});
      crew.at(.91,0,.11).person(C.scarlet,{cap:C.amber,crouch:.29});
    }
    for(const s of both) {
      const post=m.at(13.71*s,2.86,-4.76);
      post.post(0,0,-.27,8.11,.113,C.steel);
      const sock=post.at(0,7.96,0).act((p,w,r,t,water)=>{
        const [u,v]=m.wind(water,1,s,t);
        return [0,0,0,atan2(u,v),.52-.26*pulse(p,.07,.87)+.09*sin(11*p)];
      });
      for(let k=0;k<6;k++)sock.line([0,0,k*.613],[0,0,(k+1)*.613],
        .491-k*.041,k%2?C.ivory:C.scarlet,M.fabric,.45-k*.041);
    }
  });

  function balloon(m,hue) {
    const hoops=[ [5.26,1.28],[7.38,2.14],[13.31,6.27],[17.31,7.44],[20.33,7.11],
      [23.68,5.23],[25.13,3.11],[25.74,.61] ];
    const n=m.n(24,16,10);
    const point=(j,i)=>{
      const [y,r]=hoops[j],a=TAU*i/n;
      return [r*cos(a),y,r*sin(a)];
    };
    for(let i=0;i<n;i++) {
      for(let j=0;j<hoops.length-1;j++){
        const c=j===3?C.honey:(i+j%3)%2?hue:C.ivory;
        m.quad(point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1),c,M.fabric);
      }
      if(m.mid)m.tube(hoops.map((_,j)=>point(j,i)),.046,C.cane,M.fabric);
    }
    m.post(0,0,25.69,25.79,.66,C.oak,M.fabric);
    m.box(0,.71,0,2.77,1.38,2.24,C.oak,M.wood);
    m.box(0,1.34,0,2.89,.23,2.41,C.cane,M.wood);
    for(const s of both)for(const d of both) {
      m.line([s*1.21,.91,d*.99],[s*.86,5.33,d*.86],.074,C.cane,M.fabric);
      m.line([s*1.19,1.41,d*.76],[s*.64,2.76,d*.47],.067,C.iron);
    }
    m.post(0,0,2.41,2.93,.48,C.iron);
    m.at(.67,.01,.17,.48).person(C.scarlet,{cap:C.ivory});
    burner(m.at(0,2.88,0),.71,.082,.627);
  }
  scene("fiesta","balloon",shore(17.7,53.8,{aim:24,
    layout:t=>t.difficulty==="sport"?{station:76,side:-1}:null,
    path:p=>{
      const u=ease(p,.069,.94);
      return [-2.4+5.23*u,3.07+21.87*u,-1.47+3.46*u,.41*u,.071*sin(PI*u),.031*cos(TAU*u)];
    }
  }),m=>{
    m.rock(0,-2.61,0,13.43,5.21,11.67,0xad5729,M.sand);
    m.box(0,2.61,0,15.14,.91,9.33,C.cedar,M.wood);
    const basket=m.act();
    balloon(basket,0xc62858);
    for(const s of both) {
      m.post(6.31*s,-3.22,2.71,4.27,.31,C.oak,M.wood);
      m.rig([6.31*s,4.02,-3.22],basket,[1.21*s,.31,-.81],.051,C.cane);
    }
  });

  // 81. A gust sweeps past the arcaded balcony. The carved stone
  // shutters below the portico rotate away from an eight-pointed star.
  function rosette(m,r,c,sides=8) {
    for(let i=0;i<sides;i++){
      const point=(k,d,h=0)=>[d*r*cos(TAU*k/sides),d*r*sin(TAU*k/sides),h];
      m.tri(point(i-.5,.46),point(i,1),[0,0,.16*r],c,M.metal);
      m.tri([0,0,.16*r],point(i,1),point(i+.5,.46),tint(c,.73),M.metal);
    }
  }
  scene("aqaba","dust",shore(20.3,25.9),m=>{
    m.rock(0,-2.93,-1.67,14.67,4.96,9.31,C.terra,M.sand);
    m.box(0,10.36,-3.77,22.94,17.13,11.01,0xcc7740,M.sand);
    for(let j=-2;j<=2;j++){
      sash(m.at(j*4.43,11.49,1.79),2.6,4.91,null,C.cane);
      adobe(m,j*4.43,7.96,5.71,8.74,.63);
    }
    m.box(0,7.74,4.19,24.3,.77,6.11,C.cane,M.rock);
    m.box(0,16.91,4.19,24.36,1.29,6.14,0xc78046,M.rock);
    for(let j=-9;j<=9;j++)m.post(j*1.23,6.94,7.81,10.21,.21,C.sand,M.rock);
    m.line([-11.53,10.16,6.94],[11.53,10.16,6.94],.31,C.sand,M.rock);
    dust(m.at(-1.7,8.37,6.31),6.89,12.41,.03,.806,0xe29d59);
  });
  scene("aqaba","star",shore(17.4,22.9),m=>{
    m.rock(0,-2.93,0,13.71,5.31,9.34,C.terra,M.sand);
    m.box(0,9.27,-1.81,23.91,14.89,7.36,0xc17c4d,M.sand);
    m.box(0,9.18,1.96,12.86,12.67,.23,C.navy,M.glass);
    m.ring(0,9.41,2.39,5.37,5.37,.19,C.cane);
    m.box(0,16.98,.11,25.71,1.37,9.06,C.cane,M.rock);
    gable(m.at(0,17.47,.11),24.38,9.04,4.43,C.terra,C.sand);
    for(const d of both) {
      adobe(m,9.11*d,2.01,3.51,14.33,1.33,C.sand);
      const gate=m.at(6.13*d,9.31,3.73).act(p=>[0,0,0,1.56*d*ease(p,.04,.57)]);
      gate.box(-3.04*d,0,0,6.11,12.43,.71,0xe1aa71,M.sand);
      for(let j=-2;j<=2;j++){
        const y=j*2.39;
        gate.box(-3.03*d,y,.39,5.97,.23,.17,C.terra,M.rock);
        gate.box(-1.61*d,y+.43,.39,2.83,.14,.17,C.oak,M.wood);
      }
    }
    rosette(m.at(0,9.41,2.39),4.97,C.honey);
    const light=m.at(0,9.41,3.26).act((p,w)=>[0,0,0,0,0,.36*ease(p),show(p,w,.313,.771)]);
    light.orb(0,0,0,1.23,1.23,.81,C.honey,M.light);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      light.line([0,0,0],[4.4*cos(a),4.4*sin(a),.21],.238,C.honey,M.light,.059);
    }
  });


  // T12 · 20. A single stone strikes a resonant pool. Three resonator
  // ranks answer in succession as the expanding wave reaches the walls.
  function facets(m,x,y,z,height,r,color,mat=M.ice,tilt=0) {
    const n=m.n(7,6,5);
    const shape=[[0,1],[.21,1.08],[.73,.79],[1,.051]];
    const pt=(i,[h,d])=>{
      const a=i*TAU/n;
      return [x+tilt*h+r*d*cos(a),y+height*h,z+r*d*sin(a)];
    };
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){
      const a=shape[j],b=shape[j+1];
      m.quad(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),tint(color,.73+.11*j+.083*(i%3)),mat);
    }
  }
  scene("fan","echo",sea(18.9,22.3,{
    // Returning riders need to see the last two echoes after the vault.
    layout:t=>t.difficulty==="rookie"?{station:23,side:-1}
      :t.difficulty==="sport"||t.difficulty==="pro"?{station:t.venue.split,side:1}:null,
  }),m=>{
    for(let j=0;j<3;j++) {
      const wake=m.float((p,w)=>{
        const u=clamp((p-.127-.181*j)/.381),k=pulse(u,0,1)*w;
        return [0,.16,.41,0,0,0,k*(.31+.69*u),k,k*(.31+.69*u)];
      });
      wake.ring(0,0,0,12.33,9.43,.134,C.spray,M.spray,true);
      for(const s of both) {
        const a=s*(.47+.529*j);
        const wall=m.at(-11.73*sin(a),0,-10.51*cos(a),a);
        const h=10.63+3.46*j;
        wall.rock(0,-3.22,0,3.98,h,4.59,C.slate);
        facets(wall,0,h-4.11,1.21,6.41,1.98,0x8292bf,M.ice,s*1.72);
        const face=wall.act((p,w,r)=>{
          const u=pulse(p,.179+.174*j,.473+.174*j)*w;
          return [0,0,(r?.33:.79)*u,0,0,0,u,u,1];
        });
        for(let l=-1;l<=1;l++)face.post(l*1.27,3.21,-.51,h*.71,.51,C.cyan,M.light);
      }
    }
    m.rock(0,14.61,-2.14,13.43,3.98,4.81,C.iron);
    facets(m,0,15.11,0,-3.89,1.67,C.slate,M.rock);
    const bead=m.act(p=>[0,10.43-11.81*ease(p,0,.172),0,p*4]);
    bead.rock(0,0,0,1.17,1.38,1.14,C.rock);
    splash(m,.139,5.63,4.73,.53);
  });
  scene("fan","crystals",shore(20.3,25.9),m=>{
    for(const s of both)m.rock(s*12.01,-2.62,-2.43,5.43,23.91,8.48,C.iron);
    m.rock(0,16.91,-2.73,15.77,7.23,9.23,C.slate);
    for(let j=-4;j<=4;j++){
      const x=j*2.83,h=7.41+4.16*cos(j*2.46);
      const hue=[0x37edcd,0x76ceff,0xd193fa][(j+6)%3];
      const start=.064*(j+4);
      const light=m.at(x,18.16,1.54).act((p,w,r)=>{
        const u=show(p,w,start,start+.179);
        return [0,0,0,0,0,0,.51+.57*u,.61+.43*u,.51+.57*u];
      });
      facets(m,x,18.16,1.54,-h,1.21,tint(hue,.41),M.ice,.261*j);
      facets(light,0,0,0,-h,1.21,hue,M.light,.261*j);
      if(m.mid)facets(m,x+.67,17.26,3.11,-h*.61,.51,C.ice,M.ice,-.1*j);
    }
  });

  // 28. A drop lengthens at the stalactite tip, pinches off, falls
  // under gravity and breaks against the crown of the lower crystal.
  scene("amber","drop",shore(15.7,25.2,{
    layout:t=>t.difficulty==="sport"?{station:t.venue.split-2,side:1}:null,
  }),m=>{
    m.rock(0,-3.04,-.41,12.81,5.91,7.43,0x5d443c);
    for(const s of both){
      m.rock(s*8.46,.13,-2.17,3.81,21.14,5.61,0x865934);
      facets(m,s*7.61,17.47,-1.76,-13.17,1.16,0xbe712d,M.metal,-2.81*s);
    }
    m.rock(0,18.64,-2.16,10.63,4.19,7.31,0xb96f2b);
    facets(m,0,19.41,1.39,-5.27,2.56,0xef8921,M.metal);
    facets(m,0,1.91,1.39,3.14,3.21,C.cane,M.metal);
    const drop=m.at(0,14.61,1.39).act((p,w)=>{
      const u=clamp((p-.127)/.292),size=(.27+.73*show(p,w,0,.127))*(1-ease(p,.394,.431));
      return [0,-1.22*ease(p,0,.127)-8.06*u*u,0,0,0,0,size,size*(1.3-.57*u),size];
    });
    drop.turn([[-1.09,.24,0xff8427],[-.61,.91,0xec6b12],[0,1.03,C.amber],
      [.73,.59,C.honey],[1.87,.041,C.amber]],m.n(13,9,6),M.metal);
    drop.orb(.41,.21,.76,.19,.33,.13,C.ivory,M.light);
    const q=m.rng(1905);
    for(let j=0;j<5;j++) {
      const shards=m.at(0,5.11,1.39).act(p=>{
        const u=clamp((p-.414)/(.271+j*.037)),k=ease(u,0,.054)*(1-ease(u,.86,1));
        return [0,3.41*4*u*(1-u)-2.89*u,0,.19*j+u*.36,0,0,k*u,k,k*u];
      });
      for(let i=0;i<m.n(17,11,7);i++){
        const a=q(0,TAU),d=q(2.81,8.61),h=q(.24,.91);
        shards.fleck(d*cos(a),q(-.61,.94),d*sin(a),.31*h,h,i%3?C.amber:C.honey,M.light);
      }
    }
  });
  scene("amber","vein",shore(18.4,22.8),m=>{
    const nodes=[[-12,2],[-9.31,6.74],[-6.43,5.83],[-3.13,11.31],[.73,10.11],
      [3.87,14.48],[7.54,13.13],[10.61,18.61]];
    m.box(0,8.38,-1.01,24.51,20.31,7.31,0x5a4545,M.rock);
    for(const s of both)m.rock(12.36*s,-3.23,0,3.53,19.81,5.22,0x915a34);
    for(let i=0;i<nodes.length-1;i++){
      const [x,y]=nodes[i],[u,v]=nodes[i+1],start=.081*i;
      m.line([x,y,3.01],[u,v,3.01],.56,C.cedar,M.rock);
      const light=m.at(x,y,3.43).act((p,w)=>{
        const k=show(p,w,start,start+.194);
        return [0,0,0,0,0,0,k];
      });
      light.line([0,0,0],[u-x,v-y,0],.47,C.amber,M.light);
      const d=(i%2?.87:-.81);
      light.line([1.37*d,1.09,0],[0,0,0],.138,C.honey,M.light,.27);
      light.line([1.37*d,1.09,0],[.81*d,2.49,.27],.131,C.honey,M.light,.09);
      facets(light,.71,.21,.07,2.11,.48,C.honey,M.metal,d);
    }
  });

  // 40. Two charged insulators bridge a single narrow fault. Keep the
  // discharge local, with one rise and a long fall even at reduced motion.
  function coil(m,h) {
    m.post(0,0,0,h,1.23,C.iron);
    for(let i=0;i<7;i++)m.post(0,0,h*(.18+i*.093),h*(.207+i*.093),1.96,C.cane,M.metal,2.21);
    m.post(0,0,.84*h,.91*h,2.83,C.steel);
    m.orb(0,h,0,2.41,1.81,2.41,C.iron,M.metal);
    if(m.mid)curve(m,44,t=>[1.41*cos(8*PI*t),h*(.137+.61*t),1.41*sin(8*PI*t)],.116,.116,C.terra,M.metal,4);
  }
  scene("thunder","discharge",shore(18.3,26.8),m=>{
    m.box(0,.41,0,27.61,4.84,14.37,C.iron,M.rock);
    m.box(0,11.61,-4.71,26.31,17.77,4.31,C.navy,M.metal);
    for(const s of both){
      coil(m.at(9.61*s,2.81,.91),13.11);
      m.post(s*9.61,.91,10.36,11.19,2.31,C.scarlet,M.paint);
      const lit=m.act((p,w,r)=>[0,0,1.14*show(p,w,.137,.203)*(1-ease(p,.33,.69))]);
      for(let j=0;j<5;j++)lit.box(s*(2.03+j*2.36),8.43,-3.34,1.41,8.71,.41,C.cyan,M.light);
    }
    const stroke=m.at(0,15.91,.91).act((p,w,r)=>{
      const k=show(p,w,.107,.171)*(1-ease(p,.201,.61));
      return [0,0,0,0,0,0,k,k,k];
    });
    const q=m.rng(13);
    const arc=[[ -9.61,0,0 ]];
    for(let i=1;i<12;i++){
      arc.push([-9.61+1.6*i,q(-1.51,2.13),q(-.91,.61)]);
      if(i%3===0) {
        const v=arc.at(-1),d=i%2?1:-1;
        stroke.tube([v,[v[0]+1.11,v[1]+1.41*d,1.01],[v[0]+.41,v[1]+3.61*d,1.31]],.09,C.cyan,M.light);
      }
    }
    arc.push([9.61,0,0]);
    stroke.tube(arc,.56,0x60baff,M.veil);
    stroke.tube(arc,.164,0xc0fbff,M.light);
  });
  scene("thunder","turbine",sea(17.7,17.9),m=>{
    m.box(0,6.21,-1.94,28.71,18.22,9.29,0x3e5960,M.rock);
    for(const s of both){
      const f=m.at(6.91*s,6.93,2.97);
      f.ring(0,0,.24,5.43,5.43,.62,C.steel);
      f.line([0,0,-.34],[0,0,.14],5.16,C.ink);
      const rotor=f.at(0,0,.61).act((p,w,r,t)=>{
        const acc=clamp((p-.19)/.36),run=.18*acc*acc+max(0,p-.55);
        return [0,0,0,0,0,s*TAU*(s<0?p-run:run)*(r?.94:3.74)];
      });
      for(let j=0;j<7;j++){
        const pt=(v,d,h=0)=>[v*cos(TAU*j/7+d),v*sin(TAU*j/7+d),h];
        rotor.quad(pt(.91,0),pt(.89,.71),pt(4.91,.37,.31),pt(4.77,-.14,.91),s<0?C.amber:C.surge,M.metal);
      }
      rotor.line([0,0,.11],[0,0,1.61],1.29,C.steel);
      const lever=f.at(0,6.89,0).act(p=>[0,0,0,0,0,.97*s*(1-2*ease(p,.31,.43))]);
      lever.post(0,0,.12,2.51,.163,C.scarlet);
      lever.orb(0,2.41,0,.44,.44,.44,C.amber,M.paint);
      const out=f.at(0,-4.56,0).act(p=>{
        const u=.13+.87*(s<0?1-ease(p,.23,.47):ease(p,.257,.613));
        return [0,0,0,0,0,0,u];
      });
      spill(out,6.81,3.37,7.16);
    }
  });

  // 64. The lamp, cap, handle and glow turn as one rigid pendant.
  function lantern(m,k=1,hue=C.honey) {
    m.post(0,0,-1.73*k,-1.56*k,.97*k,C.iron,M.metal);
    m.post(0,0,-1.56*k,-.24*k,.79*k,hue,M.light,.91*k,8);
    m.post(0,0,-.24*k,.26*k,1.14*k,C.terra,M.metal,.37*k,8);
    m.ring(0,.39*k,0,.26*k,.26*k,.071*k,C.cane);
    for(const s of both)for(const d of both){
      m.line([.61*s*k,-1.61*k,.61*d*k],[.71*s*k,-.19*k,.71*d*k],.061*k,C.iron);
    }
    m.orb(0,-.96*k,0,1.43*k,1.36*k,1.43*k,hue,M.veil);
  }
  scene("lucia","lantern",shore(20.3,25.9,{
    layout:t=>t.difficulty==="sport"?{station:t.venue.split-3,side:1}:null,
  }),m=>{
    for(const s of both){
      const rock=m.at(12.81*s,0,-1.77);
      rock.rock(0,-2.06,0,5.83,13.92,8.06,C.slate);
      rock.rock(0,9.81,0,4.33,4.19,7.44,C.pine,M.leaf);
      rock.post(0,0,10.39,21.31,.73,C.cedar,M.wood);
      rock.line([0,13.77,0],[-4.37*s,19.37,0],.46,C.oak,M.wood);
    }
    m.box(0,19.67,-1.77,26.43,.93,5.41,C.oak,M.wood);
    for(const s of both){
      m.line([-12.71,22.17,s*2.39-1.77],[12.71,22.17,s*2.39-1.77],.169,C.cane,M.wood);
      for(let j=-5;j<=5;j++)m.post(j*2.41,-1.77+s*2.39,20.07,22.19,.119,C.cane,M.wood);
    }
    const pendant=m.at(0,19.41,-1.77).act((p,w,r)=>{
      const v=show(p,w,0,.114)*sin(TAU*2.14*p)*Math.exp(-1.41*p);
      return [0,0,0,0,.19*v,(r?.37:.89)*v];
    });
    pendant.post(0,0,-6.78,0,.13,C.iron);
    lantern(pendant.at(0,-8.16,0),2.16);
  });
  function batWing(m,s) {
    const a=([x,y,z])=>[x*s,y,z];
    const hand=a([.62,.12,.19]);
    const edge=[[.07,0,.24],[.61,.14,.42],[1.33,.047,.07],[.83,0,-.04],
      [.73,.01,-.39],[.49,0,-.27],[.23,-.01,-.417],[.16,-.03,-.31],[.05,0,-.33]];
    for(let i=0;i<edge.length-1;i++){
      m.tri(hand,a(edge[i]),a(edge[i+1]),i<2?C.ink:0x372535,M.matte);
      if(m.mid&&i%2===0)m.line(hand,a(edge[i]),.018,C.ink,M.matte,.009);
    }
    m.line(a([.05,0,.17]),hand,.048,C.ink,M.matte,.032);
  }
  scene("lucia","bats",sea(22.7,21.7),m=>{
    for(const s of both){
      m.rock(s*8.01,-2.71,-10.51,4.96,19.98,5.71,C.iron);
      m.rock(s*7.39,11.19,-9.41,6.43,6.54,6.81,C.pine,M.leaf);
    }
    m.rock(0,11.49,-10.81,9.17,6.06,4.96,C.slate);
    m.line([0,12.41,-6.61],[0,9.71,-3.97],.13,C.cane,M.fabric);
    lantern(m.at(0,8.86,-3.96),1.44);
    for(let j=-1;j<=1;j++){
      const flock=m.act(p=>{
        const u=ease(p,.117+.093*j,.831+.074*j);
        return [j*(1.46+8.37*u*u),3.49+9.74*u+j,-10.71+23.17*u,j*.43,-.29+.17*cos(u*TAU),.14*sin(16*u)];
      });
      const n=m.n(4,3,2);
      const wings=both.map(s=>flock.act((p,w,r)=>[0,0,0,0,0,s*(.16+.74*sin((r?18:56)*p+3.46*j))]));
      for(let i=0;i<n;i++){
        const z=1.68*(i-1.5);
        const bat=flock.at(0,0,z);
        bat.orb(0,0,0,.134,.127,.37,C.ink,M.matte,6);
        for(const [k,s] of both.entries()){
          batWing(wings[k].at(0,0,z),s);
          bat.fleck(.09*s,.136,.23,.053,.19,C.ink,M.matte);
        }
      }
    }
  });

  // 99. The geothermal organ has sliding valve arms and separate steam
  // whistles. A neighbouring basalt bed opens along irregular fissures.
  scene("reykjavik","pipes",shore(16.6,28.6),m=>{
    m.rock(0,-3.24,0,12.93,6.86,8.41,C.iron);
    m.box(0,4.96,0,21.44,4.46,7.14,C.slate,M.rock);
    for(let j=-4;j<=4;j++){
      const x=j*2.16,h=21.41-2.21*Math.abs(j);
      m.post(x,0,6.71,h,.91,C.steel);
      m.post(x,0,h-.63,h+.18,.97,C.paper,M.metal);
      m.post(x,0,h+.16,h+.24,.83,C.ink,M.metal);
      m.box(x,8.69,.86,1.01,1.67,.31,C.ink,M.metal);
      m.line([x,8.47,1.07],[x,8.47,3.89],.21,C.iron);
      if(j%2!==0)continue;
      const start=.078*(j+4);
      const valve=m.at(x,8.47,3.89).act(p=>[0,0,0,0,0,1.38*pulse(p,start,start+.291)]);
      valve.ring(0,0,0,.91,.91,.127,C.terra);
      valve.line([-.89,0,0],[.89,0,0],.099,C.terra);
      valve.line([0,-.89,0],[0,.89,0],.099,C.terra);
      const mist=m.at(x,h,0).act((p,w,r,t,water)=>{
        const u=clamp((p-start)/.329),k=pulse(u,0,1)*w;
        const [x,z]=m.wind(water,1.89*u);
        return [x,3.73*u,z,.73*u,0,0,k];
      });
      for(let i=0;i<4;i++)mist.orb(.41*cos(2*i),i*1.21-1.67,.29*sin(i*2),.61+.28*i,
        1.71,.71+.26*i,0xbfeaf5,M.veil,7);
    }
  });
  scene("reykjavik","steam",shore(19.2,25.4),m=>{
    m.rock(0,-3.46,0,16.33,6.47,11.26,C.slate);
    for(let j=-1;j<=1;j++){
      const x=8.31*j,crack=m.at(x,2.77,1.77*j,.17*cos(j*2.14));
      for(const s of both) {
        const rim=crack.at(0,0,2.91*s);
        rim.rock(0,-1.41,0,4.71,3.39,2.87,C.iron);
        rim.rock(0,1.36,0,4.26,1.07,2.56,C.ice,M.snow);
      }
      crack.line([-2.17,.54,0],[2.46,.63,0],.19,C.cyan,M.light);
      plume(crack.at(0,.81,.11),17.93+2.18*cos(j*2.21),3.41,C.foam,.156+.126*j,j*.91);
    }
  });

  // T13 · 53. Three bronze watch braziers echo the torch held aloft
  // by the colossus. Each one catches when the previous flame crests.
  function brazier(m,k,hue=C.cane) {
    m.post(0,0,-1.64*k,-.41*k,.63*k,hue,M.metal,.87*k);
    m.post(0,0,-.61*k,.41*k,.96*k,C.iron,M.metal,2.24*k);
    m.post(0,0,.26*k,.53*k,2.29*k,hue,M.metal);
    for(let i=0;i<6;i++) {
      const rim=m.at(0,0,0,TAU*i/6);
      rim.line([0,-.17*k,1.43*k],[0,1.29*k,2.21*k],.121*k,hue,M.metal);
      if(m.mid)rim.line([-.27*k,.43*k,1.31*k],[.31*k,.74*k,-1.31*k],.193*k,C.cedar,M.wood);
    }
  }
  scene("rhodes","torch",shore(20.3,33.2,{aim:16}),m=>{
    m.rock(0,-3.11,-.27,16.3,6.41,12.41,C.sand,M.rock);
    for(let j=-1;j<=1;j++){
      const col=m.at(j*9.41,2.74,2.28*Math.abs(j)),h=15.31-Math.abs(j)*6.29;
      adobe(col,0,0,0,h,2.17,C.bone);
      for(let d=0;d<6;d++){
        const f=col.at(0,0,0,d*TAU/6);
        f.line([0,.09*h,2.16],[0,.84*h,1.73],.16,C.ivory,M.rock);
      }
      const top=col.at(0,h+1.39,0);
      brazier(top,1.29);
      const start=.169+.131*j;
      const flames=top.act((p,w,r)=>{
        const k=show(p,w,start,start+.11)*(1+(r?.026:.11)*sin(26*p+j));
        return [0,.49,0,0,0,0,k];
      });
      burner(flames,1.19,start,1.38);
      for(let i=0;i<4;i++) {
        const f=flames.at(0,0,0,i*TAU/4);
        f.turn([[0,.74,0xff9023,0,.97],[2.13,.91,0xf97222,.41,.83],
          [4.71,.41,0xffad29,-.16,.54],[5.41,.054,C.honey,-.81,1.07]],m.n(9,7,5),M.lava);
      }
      if(!j)plume(top.at(0,1.94,0),12.29,1.78,0x8c7c75,start+.066,1.81);
    }
  });

  // Gates on a side waterway release a harbour chain. Each link has the
  // tangent angle of the sagging chain. Alternating the eye planes makes
  // them interlock, with the first centre link touching down at .442.
  scene("rhodes","chain",sea(22.8,18.3),m=>{
    for(const s of both) {
      const tower=m.at(s*14.46,0,.13);
      tower.rock(0,-3.41,0,5.69,7.19,7.17,C.sand);
      tower.post(0,0,1.74,14.61,4.14,C.bone,M.rock,3.54,10);
      tower.post(0,0,13.43,14.61,3.83,C.sand,M.rock,4.37);
      for(let i=0;i<8;i++){
        const f=tower.at(0,0,0,i*TAU/8);
        f.box(0,15.46,3.41,1.69,1.86,1.61,C.ivory,M.rock);
      }
      tower.line([0,8.93,2.96],[0,8.93,5.42],.61,C.iron);
      const drum=tower.at(0,8.93,4.67).act((p,w,r)=>[0,0,0,0,0,s*ease(p,.089,.587)*(r?2.16:8.61)]);
      drum.ring(0,0,0,2.16,2.16,.39,C.cane);
      for(let j=0;j<3;j++){
        const a=j*PI/3;
        drum.line([-2.17*cos(a),-2.17*sin(a),0],[2.17*cos(a),2.17*sin(a),0],.21,C.oak,M.wood);
      }
    }
    const n=m.n(11,9,7),pitch=28.78/(n-1);
    for(let i=0;i<n;i++) {
      const t=2*i/(n-1)-1;
      const link=m.at(t*14.39,0,4.69).act(p=>{
        const progress=ease(p,.089,.674);
        const sag=2.49+9.01*progress;
        const slope=2*t*sag/14.39;
        return [0,8.93-sag*(1-t*t),0,0,i%2?1.06:-.36,atan2(slope,1),hypot(1,slope),1,1];
      });
      link.ring(0,0,0,.779*pitch,.714,.22,C.iron);
      if(m.mid)link.line([0,-.61,0],[0,.61,0],.123,C.steel);
    }
    for(const s of both)splash(m.at(3.13*s,0,4.76),.442,6.38,4.83,.81);
  });

  // 55. Mount both shutters on the actual entrance and exit arches of
  // the secret race line. A reverse race changes which emits the sound.
  // Never project solid leaves into the 14 m clearance envelope.
  function horn(m,d,k) {
    m.line([.07*d*k,0,0],[1.16*d*k,.34*k,0],.55*k,C.cane,M.metal,.432*k);
    m.line([1.16*d*k,.34*k,0],[1.69*d*k,1.21*k,0],.432*k,C.ivory,M.metal,.251*k);
    m.line([1.69*d*k,1.21*k,0],[1.83*d*k,2.31*k,0],.251*k,C.ivory,M.metal,.031*k);
  }
  scene("crete","shutter",sky(159,24.6,{side:1,station:51,aim:17,lead:t=>t.branch.span*.5+120,
    path:(p,w,r,c)=>c.portal(c.sign<0,17)}),m=>{
    for(const last of [false,true]) {
      const [x,y,z,a,sill]=m.ctx.portal(last),h=m.at(x,y,z,a);
      h.box(0,19.86,.13,2.23*sill,1.16,3.41,0x912820,M.rock);
      h.box(0,20.57,.13,2.36*sill,.47,3.54,C.sand,M.rock);
      h.box(0,17.33,.68,2.04*sill,4.01,1.14,C.ink,M.rock);
      h.box(0,20.23,1.96,2.97*sill,.43,.69,C.iron,M.metal);
      for(const s of both) {
        const k=sill/2;
        horn(h.at(0,21.03,.31),s,1.21);
        h.post(s*sill,.91,15.57,19.93,.84,C.rust,M.rock,.96);
        h.box(s*k,16.34,1.63,k*1.76,.29,.43,C.lagoon,M.metal);
        const wing=h.at(0,14.32,2.19).act(p=>{
          const u=ease(p,.041,.326);
          return [s*k*1.24*u,.86*u,-.37*u];
        });
        wing.box(s*k*.78,2.43,0,1.55*k,4.86,.71,0xb64926,M.rock);
        for(const offset of [.21,1.27]){
          wing.line([s*k*offset,4.57,0],[s*k*offset,5.87,0],.176,C.cane);
          wing.line([s*k*offset,5.67,-.19],[s*k*offset,5.67,.43],.321,C.iron);
        }
        wing.box(s*k*.78,.41,.43,1.55*k,.36,.19,C.cane,M.metal);
        wing.box(s*k*.78,4.61,.43,1.55*k,.31,.19,C.sand,M.rock);
        const meander=[[0,1.31],[.59,1.31],[.59,3.61],[.23,3.61],[.23,2.17],[.37,2.17]];
        for(let i=0;i<2;i++){
          wing.tube(meander.map(([x,y])=>[s*k*(.137+.71*i+x),y,.46]),.167,C.ivory,M.rock);
        }
        const light=h.at(0,17.5,1.46).act((p,w)=>{
          const u=ease(p,.167,.43);
          return [0,0,0,0,0,0,u];
        });
        light.line([.28*s,-.91,0],[2.91*s,1.16,0],.307,C.cyan,M.light);
        light.line([2.91*s,1.16,0],[4.13*s,-.71,0],.31,C.cyan,M.light);
        if(m.mid)light.orb(s*2.39,0,0,3.41,1.73,.63,C.cyan,M.veil);
      }
    }
  });
  scene("crete","fresco",sea(23.6,25.9),m=>{
    m.box(0,8.41,-4.43,28.17,21.11,9.17,0xba5737,M.rock);
    m.box(0,10.03,.37,22.94,13.61,.78,0x258693,M.paint);
    for(const s of both){
      adobe(m,14.19*s,.87,-3.91,22.16,2.17,0xb2341a);
      m.box(0,10.03+6.46*s,1.06,22.91,.73,.71,C.sand,M.rock);
      m.box(0,10.03+5.73*s,1.14,22.81,.32,.71,C.rust,M.paint);
      m.orb(s*7.37,10.11,1.03,1.64,1.67,.51,C.terra);
      rosette(m.at(s*7.37,10.11,1.69),1.31,C.ivory);
      const wall=m.at(0,19.68,2.13).act(p=>{
        const k=ease(p,.127,.538);
        return [(6.33+6.38*k)*s,0,0,.27*k*s,0,0,1-.67*k,1,1];
      });
      spill(wall,12.89,20.71,5.41);
      splash(m.at(11.71*s,0,6.61),.148,6.13,5.36,.71);
      horn(m.at(0,10.83,1.71),s,1.87);
      m.orb(1.12*s,9.89,2.03,.31,.36,.26,C.ink,M.metal);
    }
    m.box(0,19.07,-1.77,34.81,1.33,8.34,C.sand,M.rock);
    m.turn([[6.16,.91,0x83271b,0,1.61,.46],[9.91,2.43,C.terra,0,1.53,.39],
      [11.84,2.14,0xb64421,0,1.53,.39]],m.n(13,9,7),M.paint);
    m.orb(0,6.76,1.91,1.27,.71,.67,C.cane,M.paint);
    m.ring(0,6.11,2.46,.52,.52,.09,C.honey,M.metal);
  });

  // 61. The broken galleon's shore-side sailmaker has three square sails
  // on drying yards. A gust first backs the foot, then shakes each panel.
  function yard(m,width,drop,paint,start) {
    const sail=m.act((p,w,r,t,water)=>{
      const [x,z]=m.wind(water,.49);
      const u=pulse(p,start,start+.519)*w;
      const gust=sin((r?18:53)*(p-start));
      return [0,0,0,x*u,.046+(z+(r?.11:.32)*gust-.21)*u,.061*cos(23*p)*u];
    });
    sail.line([-.57*width,0,0],[.57*width,0,0],.17,C.oak,M.wood);
    const n=m.n(13,9,5),steps=m.n(10,6,4);
    const pt=(i,j)=>{
      const u=i/n,v=j/steps,lift=sin(PI*u);
      const x=width*(u-.5)*(1-.11*v);
      const y=-drop*v*(1-.09*lift*v);
      const z=drop*(.213*sin(PI*v)+.043*sin(PI*v*2.7+u*5.61))*(.21+.79*lift)+
        .14*v*sin(5.41*TAU*u);
      return [x,y,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<steps;j++){
      const c=j===steps-1?C.cane:i%4?paint:mix(paint,C.ivory,.39);
      sail.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c,M.fabric);
    }
    for(const i of [0,n]){
      const s=i?1:-1;
      sail.line([0,2.44,-.54],pt(i,0),.059,C.cane,M.fabric);
      if(m.mid)sail.line(pt(i,steps),[s*width*.39,-drop-.48,-.77],.037,C.cane,M.fabric);
    }
  }
  scene("antigua","canvas",sea(22.7,27.2,{aim:13}),m=>{
    m.box(0,2.11,-.86,33.23,1.31,9.87,C.oak,M.wood);
    for(let j=-1;j<=1;j++){
      const base=m.at(j*10.83,2.47,1.04-1.11*j*j,.13+j*.21),h=20.7-3.68*j*j;
      for(const s of both)for(const d of both)base.post(3.43*s,3.54*d,-6.61,.71,.46,C.cedar,M.wood);
      base.post(0,0,.03,h,.51,C.cedar,M.wood,.27);
      base.post(0,0,h-.19,h+.37,.45,C.cane,M.metal);
      const size=(h-5.06)*.51;
      yard(base.at(0,h-2.67,.43),8.06,size*.87,C.ivory,.131+.093*j);
      yard(base.at(0,h-2.79-size,.57),9.48,size,j?0xb82e25:C.ivory,.272+.103*j);
      for(const s of both) {
        base.line([0,h-.41,0],[4.81*s,.32,-1.47],.071,C.cane,M.fabric);
        base.post(3.43*s,3.54,.18,1.27,.23,C.cedar,M.wood);
      }
      base.at(.61,.34,1.69,.13*j).person(j?C.ivory:C.scarlet,{cap:C.navy});
    }
  });
  scene("antigua","coins",sea(16.7,18.3),m=>{
    m.rock(-2.01,-3.17,-2.61,11.67,9.88,7.63,0x95664e);
    m.box(0,6.41,-.22,15.77,1.71,7.74,C.cedar,M.wood);
    for(const s of both) {
      m.line([5.67*s,5.91,2.17],[5.67*s,-.79,4.71],.91,C.cedar,M.wood);
      m.post(6.11*s,-2.77,6.81,10.36,.41,C.oak,M.wood);
    }
    const chest=m.at(0,7.81,2.37).act(p=>[0,0,0,0,.79*ease(p,.131,.389)]);
    chest.box(0,.64,-1.53,7.24,2.29,3.77,C.oak,M.wood);
    const lid=chest.at(0,1.87,-3.37).act(p=>[0,0,0,0,-2.36*ease(p,.037,.239)]);
    lid.box(0,.61,1.79,7.31,1.29,3.74,C.cedar,M.wood);
    for(const s of [-1,0,1]) {
      chest.box(2.94*s,.64,-1.53,.53,2.41,3.89,C.cane,M.metal);
      lid.box(2.94*s,.61,1.79,.53,1.41,3.86,C.cane,M.metal);
    }
    const heap=chest.act(p=>[0,1.55-ease(p,.191,.56),-1.67]);
    heap.orb(0,0,0,3.29,.89,1.73,C.amber,M.metal);
    const n=m.n(7,5,4),q=m.rng(618);
    for(let j=0;j<n;j++){
      const start=.23+.38*j/(n-1);
      const plane=m.at(0,8.34,3.54).act(p=>{
        const u=clamp((p-start)/.331);
        const size=ease(u,0,.071)*(1-ease(u,.889,1));
        return [1.73*sin(4.21*j)*u,1.76*u-12.31*u*u,6.41*u,.21*sin(j)*u,0,0,size];
      });
      for(let i=0;i<m.n(16,11,7);i++){
        const coin=plane.at(q(-3.13,3.13),q(-.61,.69),q(-1.13,1.11),q(0,TAU));
        coin.line([0,0,0],[0,q(-.09,.09),.104],.253,i%4?C.honey:C.amber,M.paint);
        if(m.mid)coin.line([0,0,-.021],[0,0,.13],.116,C.honey,M.light);
      }
    }
    splash(m.at(0,0,9.21),.521,4.86,2.67,.976);
  });

  // 63. A signal brazier over the harbour magazine sends up two
  // differently coloured smoke plumes. A gaff-rigged schooner departs.
  scene("jamaica","smoke",shore(20.3,36.7,{aim:17}),m=>{
    m.rock(0,-3.61,-.87,14.31,7.69,11.34,C.rock);
    m.post(0,0,2.43,11.13,9.87,C.oak,M.rock,8.26,9);
    m.post(0,0,10.67,11.73,9.41,C.sand,M.rock,9.43,9);
    for(let j=0;j<9;j++){
      const face=m.at(0,0,0,TAU*j/9);
      face.box(0,12.67,8.11,4.39,2.39,1.64,C.bone,M.rock);
      face.box(0,7.76,8.49,.97,2.39,.36,C.ink,M.rock);
    }
    for(const s of both){
      const pan=m.at(4.17*s,13.43,.44);
      brazier(pan,1.31);
      const start=s<0?.034:.261;
      burner(pan.at(0,.34,0),.76,start,start+.591);
      plume(pan.at(0,.74,0),23.48,4.76,s<0?0xf9dfaa:0x894435,start,1.33);
    }
  });
  function schooner(deck) {
    for(const s of both){
      const aft=s===-1,h=aft?16.23:13.33,z=s*4.44;
      const mast=deck.at(0,0,z);
      mast.post(0,0,.03,h,.21,C.cedar,M.wood,.09);
      mast.line([0,h-.73,0],[0,.69,9.86*s-z],.043,C.cane,M.fabric);
      const sail=mast.at(0,2.13,0).act((p,w)=>{
        return [0,0,0,.83-.64*ease(p,.073,.632)+.034*sin(p*17.61)*w];
      });
      const foot=aft?6.83:7.31,top=h-4.34;
      sail.line([0,0,0],[0,.56,-foot],.087,C.oak,M.wood);
      sail.line([0,top*.67,0],[0,top,-foot*.71],.097,C.oak,M.wood);
      const pt=(a,b)=>[.87*sin(PI*a)*sin(PI*b),b*top*(.67+.33*a)+.53*a,
        -foot*a*(1-.29*b)];
      const n=deck.n(9,6,4);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++)sail.quad(
        pt(i/n,j/n),pt((i+1)/n,j/n),pt((i+1)/n,(j+1)/n),pt(i/n,(j+1)/n),
        i===n-1?C.terra:C.ivory,M.fabric);
      sail.tri([0,top*.69,0],[0,h-2.39,0],[0,top,-foot*.69],C.ivory,M.flag);
    }
    deck.line([0,.43,7.31],[0,1.37,14.01],.17,C.cedar,M.wood);
    deck.tri([0,12.39,4.71],[0,3.41,4.77],[0,1.47,13.84],0xefe2ad,M.fabric);
    deck.at(0,0,-5.61).cabin(3.41,1.61,3.14,C.cedar);
    for(const s of both) {
      deck.tube([[s*2.21,1.01,-9.41],[s*2.93,.74,.31],[s*2.41,.63,5.63],[0,.89,9.87]],.15,C.oak,M.wood);
      deck.at(1.74*s,.09,1.89,.51).person(C.scarlet,{cap:C.navy});
    }
  }
  scene("jamaica","schooner",sea(31.7,24.3,{path:transit(31.1,4.27,.071,.96)}),m=>{
    const f=m.craft(21.33,6.09,1.14);
    f.wake(21.33,6.07,.071,.96);
    schooner(f.hull(21.33,6.09,1.84,1.14,0x473026));
  });

  // 77. Pendant lamps on the two ends of the rock passage, silhouetted
  // against the lion pedestals. A low fan of light reveals the actual gap.
  scene("okinawa","lamp",sky(156,25.9,{station:55,side:-1,aim:17,lead:t=>t.branch.span*.5+39,
    path:(p,w,r,c)=>c.portal(c.sign<0,17)}),m=>{
    for(const last of [false,true]) {
      const [x,y,z,a,sill]=m.ctx.portal(last),h=m.at(x,y,z,a);
      h.box(0,21.13,-.39,sill*2.31,.91,4.19,C.rust,M.wood);
      for(const s of both) {
        const f=h.at(s*(sill-.73),0,.41);
        f.post(0,0,15.93,21.23,.51,C.terra,M.wood);
        f.line([0,17.33,0],[-3.13*s,21.13,0],.31,C.cane,M.wood);
        f.line([0,20.87,-2.17],[0,20.87,4.43],.21,C.oak,M.wood);
        const arm=f.at(0,20.87,3.87).act((p,w,r)=>[0,0,0,0,.071*sin(14*p)*w,s*.14*sin(16*p)*w]);
        arm.post(0,0,-1.73,0,.11,C.cane,M.fabric);
        lantern(arm.at(0,-2.49,0),1.81,0xdd4f13);
        const light=arm.at(0,-4.13,0).act(p=>{
          const k=ease(p,.081,.37);
          return [0,0,0,0,0,0,k];
        });
        light.orb(0,0,0,2.33,1.94,2.33,C.honey,M.veil);
        light.post(0,0,-2.11,1.61,1.39,C.honey,M.light);
        light.line([0,-.46,0],[-s*3.93,-10.73,6.21],.31,0xffaf39,M.veil,2.81);
      }
    }
  });
  scene("okinawa","junk",sea(28.7,26.8,{path:transit(16.93,2.34,.173,.916,-1),
    layout:t=>t.difficulty==="rookie"?{station:84,side:1}:null
  }),m=>{
    const ship=m.craft(27.47,7.49,1.71);
    const deck=ship.hull(27.47,7.49,2.41,1.71,0x843923);
    ship.wake(27.47,7.49,.19,.91);
    deck.at(0,0,-9.47).cabin(6.09,2.74,5.77,C.oak,C.ink);
    gable(deck.at(0,2.79,-9.47),6.76,6.21,1.84,C.rust,C.terra);
    for(const s of both){
      deck.tube([[s*2.73,2.11,-13.21],[s*3.67,.77,-7.43],[s*3.51,.61,5.37],[0,2.31,13.42]],.21,C.cane,M.wood);
      lantern(deck.at(s*2.61,2.74,-6.67),.52,C.scarlet);
      deck.at(2.33*s,.08,4.21,.39*s).person(C.navy,{cap:C.ivory});
      for(let j=0;j<3;j++){
        const hold=deck.at(s*2.19,0,-3.61+j*1.52);
        hold.post(0,0,.06,1.64,.679,C.oak,M.wood,.58);
        for(const y of [.23,1.13])hold.post(0,0,y,y+.14,.71-.044*y,C.iron);
      }
    }
    for(let j=-1;j<=1;j++){
      const h=19.44-4.14*j*j,w=7.73-.93*j*j;
      const foot=deck.at(0,0,2.17+j*7.31);
      foot.post(0,0,0,h,.27,C.cedar,M.wood,.116);
      const sail=foot.at(0,3.46,0).act(p=>{
        const u=ease(p,.169+.07*(1-j),.51+.073*(1-j));
        return [0,0,0,.31+.36*u,0,0,1,.04+.96*u,1];
      });
      const n=m.n(10,8,6),count=m.n(7,5,3);
      const curvePoint=(i,t)=>{
        const u=i/n,d=(.78+.38*sin(PI*u)-.24*u*u);
        return [.78*sin(PI*t)*d,(h-5.29)*u+(1.54*u-.41)*t,w*d*(.31-t)];
      };
      for(let i=0;i<=n;i++){
        sail.line(curvePoint(i,0),curvePoint(i,1),.093,C.cane,M.wood);
        if(i===n)continue;
        for(let l=0;l<count;l++) {
          const a=l/count,b=(l+1)/count;
          sail.quad(curvePoint(i,a),curvePoint(i,b),curvePoint(i+1,b),curvePoint(i+1,a),
            i%3?0xcd3b23:0x901e17,M.fabric);
        }
      }
      if(m.mid)for(const i of [0,n])foot.rig([0,h-.03,0],sail,curvePoint(i,1),.046,C.cane);
    }
  });

  // T14 · 01. The temple gong swings on its own ropes. The weighted
  // striker comes to rest against the raised boss twice, at .169 and .544.
  function bronze(m,r,patina,boss) {
    const n=m.n(29,19,11);
    m.rod([0,0,-.071*r],[0,0,.031*r],r,r,patina,M.metal,n,true);
    m.ring(0,0,.016*r,.96*r,.96*r,.066*r,C.cane);
    m.ring(0,0,.046*r,.57*r,.57*r,.024*r,boss);
    m.orb(0,0,.051*r,.28*r,.28*r,.157*r,boss,M.metal);
    const count=m.mid?12:8;
    for(let i=0;i<count;i++){
      const a=i*TAU/count;
      m.orb(.77*r*cos(a),.77*r*sin(a),.044*r,.041*r,.041*r,.038*r,boss,M.metal,5);
    }
  }
  function recoil(p) {
    const ring=t=>{
      const u=clamp((p-t)/.413);
      return Math.exp(-4*u)*sin(11*PI*u)*(1-u*u);
    };
    return ring(.169)+ring(.544);
  }
  function malletSwing(p) {
    return 1-pulse(p,.014,.324)**2-pulse(p,.389,.699)**2;
  }
  function pagodaRoof(m,w,d,h,shade) {
    const seg=m.n(12,8,6);
    for(const s of both) {
      const strip=(u,t)=>{
        const x=u*w*.5,z=s*d*.57*t;
        return [x,h*(.91*(1-t)**1.39+.29*u**4*(.41+.59*t)),z];
      };
      for(let j=0;j<seg;j++){
        const a=2*j/seg-1,b=2*(j+1)/seg-1;
        for(let i=0;i<5;i++){
          const u=i*.2,v=(i+1)*.2;
          m.quad(strip(a,u),strip(a,v),strip(b,v),strip(b,u),j%2?shade:tint(shade,.86),M.rock);
        }
        m.line(strip(a,1),strip(b,1),.19,C.cane,M.wood);
        if(m.mid)curve(m,5,t=>strip(a,t),.11,.106,tint(shade,1.24),M.rock,4);
      }
    }
    m.line([-.54*w,.99*h,0],[.54*w,.99*h,0],.193,C.cane,M.wood);
  }
  scene("karst","gong",shore(20.3,25.9,{aim:11}),m=>{
    m.rock(0,-3.39,-1.03,16.73,6.11,12.16,C.slate);
    m.box(0,2.77,-.46,22.69,1.27,12.49,0x645044,M.rock);
    for(const s of both){
      m.post(8.76*s,-1.41,3.04,18.43,.93,C.scarlet,M.wood);
      m.post(8.76*s,-1.41,16.46,17.21,1.09,C.cane,M.metal);
      m.line([8.76*s,12.97,-1.41],[8.76*s,18.33,6.16],.48,C.cedar,M.wood);
      m.line([8.76*s,18.33,-5.31],[8.76*s,18.33,7.26],.47,C.terra,M.wood);
      lantern(m.at(9.24*s,17.24,5.63),1.37,C.scarlet);
    }
    for(const z of [-1.41,3.79])m.box(0,18.54,z,22.31,.86,1.01,C.terra,M.wood);
    pagodaRoof(m.at(0,19.06,.61),24.76,14.61,4.14,C.pine);
    const swing=m.at(0,18.51,-1.41).act((p,w,r)=>[0,0,0,0,(r?.048:.113)*recoil(p)]);
    for(const s of both)swing.line([s*3.43,0,0],[s*3.43,-3.69,0],.138,C.cane,M.fabric);
    bronze(swing.at(0,-7.77,0),6.03,0x796142,C.honey);
    const beat=m.at(0,18.43,3.79).act(p=>[0,0,0,0,-.59*malletSwing(p)]);
    for(const s of both)beat.line([0,0,0],[0,-7.69,s*2.41],.116,C.cane,M.fabric);
    beat.line([0,-7.69,-3.94],[0,-7.69,3.47],.69,C.cedar,M.wood);
    beat.line([0,-7.69,-3.89],[0,-7.69,-3.39],.79,C.rust,M.fabric);
    beat.line([0,-7.69,3.17],[0,-7.69,3.77],.78,C.cane);
  });

  // Group birds by wing phase. Every individual keeps its beak, feet
  // and body rigid as two independent wing meshes rotate on the shoulders.
  function flock(m,k,hue,tip,pace=41) {
    const span=k*.5;
    const planes=both.map(s=>m.act((p,w,r)=>[0,0,0,0,0,s*(.19+.71*sin(p*(r?16:pace))*w)]));
    for(let j=0;j<m.n(5,4,3);j++){
      const z=1.46*k*(j-2),body=m.at(0,0,z);
      body.orb(0,0,0,.158*span,.161*span,.569*span,hue,M.matte,6);
      body.line([0,.081*span,.39*span],[0,.17*span,.86*span],.096*span,hue,M.matte,.12*span);
      body.line([0,.17*span,.86*span],[0,.16*span,1.17*span],.081*span,C.amber,M.matte,.019*span);
      for(const [idx,s] of both.entries()){
        const wing=planes[idx].at(0,0,z);
        const point=(x,y,v)=>[x*span*s,y*span,v*span];
        body.line(point(.07,-.04,-.43),point(.11,-.063,-.98),.029*span,C.terra,M.matte);
        wing.quad(point(0,0,.22),point(.61,.091,.26),point(.53,.13,-.24),point(0,0,-.41),hue,M.fabric);
        wing.tri(point(.61,.091,.26),point(1.03,-.061,-.19),point(.53,.13,-.24),tip,M.fabric);
        if(m.mid)for(let k=0;k<4;k++){
          wing.tri(point(.55,.126,.041-.061*k),point(1-.067*k,-.061,-.21-.071*k),
            point(.54,.137,-.047-.066*k),k%2?tip:hue,M.fabric);
        }
      }
    }
  }
  scene("karst","flock",sea(25.3,25.1),m=>{
    for(const s of both){
      const rock=m.at(s*11.41,0,-8.17);
      rock.rock(0,-3.61,-2.61,6.43,14.21+2.67*s,7.43,0x666a51);
      for(let j=0;j<m.n(6,4,3);j++) {
        const stalk=rock.at(1.13*j-2.41,6.13,1.61*sin(j));
        const h=7.19+4.21*cos(j*2.71)**2;
        stalk.post(0,0,0,h,.28,C.fern,M.wood,.18);
        for(let k=1;k<=4;k++) {
          const y=h-.94*k;
          stalk.post(0,0,y,y+.13,.31,C.lime,M.wood);
          stalk.tri([0,y,0],[-.11,y,.82],[1.61*cos(j+k),y+.86,2.39],C.fern,M.leaf);
        }
      }
    }
    for(let j=-1;j<=1;j++){
      const group=m.act(p=>{
        const u=ease(p,.113+.067*j,.879+.081*j);
        return [(2.46+8.76*u)*j,1.36+(15.21+2.09*j)*u,-10.61+23.17*u,.28*j,-.34*sin(u*PI),.19*j];
      });
      flock(group,1.98,C.ivory,C.ink,46-6.43*j);
    }
  });

  // 25. Three scalloped travertine bowls overflow in sequence. The
  // outlet widens with the head of water before the lower basins fill.
  scene("terraces","overflow",sea(23.8,24.3,{
    // Keep the lip of the bowl visible past the bend.
    layout:t=>t.difficulty==="novice"?{station:26,side:-1}
      :t.difficulty==="rookie"?{station:23,side:-1}:null,
  }),m=>{
    for(let j=0;j<3;j++){
      const y=16.93-5.67*j,z=-9.44+6.46*j,x=(j%2?-1:1)*2.21;
      const f=m.at(x,0,z),start=.114+.154*j;
      const n=m.n(26,18,11);
      const edge=(i,k,v)=>{
        const a=TAU*i/n,d=1+.07*sin(5*a+j)+.046*cos(3*a);
        return [10.33*d*k*cos(a),v,6.13*d*k*sin(a)];
      };
      const surface=f.act(p=>[0,y-.48+.687*ease(p,start,start+.24),0]);
      const wall=[[-3.61,.91],[y-2.16,.89],[y-.71,1],[y+.21,1.01],[y+.19,.91],[y-2.06,.87]];
      for(let i=0;i<n;i++){
        for(let k=0;k<wall.length-1;k++){
          const [a,u]=wall[k],[b,v]=wall[k+1];
          f.quad(edge(i,u,a),edge(i+1,u,a),edge(i+1,v,b),edge(i,v,b),
            k===0?0xc1b89a:k===1?C.ivory:C.paper,M.rock);
        }
        surface.tri([0,0,0],edge(i,.93,.01),edge(i+1,.93,.01),0x38bbbf,M.falls);
      }
      const out=f.at(0,y+.23,5.71).act(p=>{
        const k=ease(p,start+.19,start+.35);
        return [0,0,0,0,0,0,k,k,k];
      });
      spill(out,8.31,6.26,3.17,0x62cacf);
      if(j===2)splash(m.at(x,0,z+8.83),.641,6.34,4.47,.997);
    }
    for(const s of both)m.rock(s*12.01,-3.24,-7.07,5.41,21.14,7.41,C.ivory,M.rock);
  });
  function blossomTree(m,k,hue) {
    const n=m.n(9,7,5);
    m.line([0,0,0],[.16*k,1.24*k,.16*k],.246*k,C.cedar,M.wood,.167*k);
    for(let j=0;j<n;j++){
      const f=m.at(.13*k,1.24*k,.13*k,j*2.413);
      const h=k*(.97+.54*cos(j*2.41)),z=k*(1+.37*sin(j*6.37));
      f.line([0,0,0],[0,h*.54,.76*z],.14*k,C.cedar,M.wood,.079*k);
      f.line([0,h*.54,.76*z],[.13*k,h,z],.081*k,C.cedar,M.wood,.041*k);
      f.orb(0,h,z,.83*k,.62*k,.79*k,tint(hue,.81+.13*cos(j)),M.leaf,7);
      if(m.mid)for(let i=0;i<5;i++){
        const a=i*TAU/5;
        const x=.61*k*cos(a),y=h+.24*k,b=.59*k*sin(a)+z;
        const shade=mix(hue,C.paper,.37+.19*sin(i));
        f.turn([[y-.23*k,.097*k,shade,x,b],[y,.44*k,shade,x,b],[y+.257*k,.31*k,shade,x,b]],
          4,M.leaf,false);
      }
    }
  }
  scene("terraces","petals",shore(19.8,27.9),m=>{
    m.rock(0,-3.34,-2.91,15.77,6.16,9.37,C.bone,M.rock);
    m.box(0,2.91,-1.16,26.61,1.03,13.71,C.ivory,M.rock);
    for(let j=-1;j<=1;j++){
      const tree=m.at(j*8.01,3.27,-1.13*j*j);
      tree.post(0,0,-.16,.91,2.17,C.sand,M.rock,2.37);
      blossomTree(tree,3.56-.54*j*j,j===0?C.ivory:0xec8b7b);
    }
    const q=m.rng(1478);
    for(let j=0;j<6;j++){
      const cluster=m.at((j%3-1)*6.67,9.41,2.61).act((p,w,r,t,water)=>{
        const u=clamp((p-.051*j)/.7);
        const [x,z]=m.wind(water,6.41*u,1);
        return [x,12.16*u-3.17*u*u,z,(r?1.77:6.14)*u,0,0,pulse(u,0,1)**.46*w];
      });
      for(let i=0;i<m.n(29,17,9);i++){
        const x=q(-3.64,3.64),y=q(-3.26,3.26),z=q(-1.77,2.41),s=q(.091,.33);
        const color=[C.ivory,C.peach,C.scarlet][(i+j)%3];
        cluster.tri([x-s,y,z],[x+s,y+.71*s,z+.27*s],[x+.61*s,y+1.09*s,z+s],color,M.leaf);
        cluster.tri([x-s,y,z],[x+.61*s,y+1.09*s,z+s],[x+.21*s,y-.49*s,z+.93*s],color,M.leaf);
      }
    }
  });

  // 68. The large bell sends its reply down two smaller aisles. On
  // the opposite bank a family of mute swans leaves the reed bed.
  scene("bled","bells",shore(20.3,25.9,{aim:13}),m=>{
    m.rock(0,-3.11,-.11,17.33,6.41,11.38,C.bone);
    m.box(0,3.54,0,29.11,1.53,7.44,C.ivory,M.rock);
    for(const [j,start] of [.138,.439,.727].entries()) {
      const bell=m.at((j-1)*9.44,4.29,0),h=11.36-j*1.01,k=2.19-j*.27;
      for(const s of both){
        bell.post(3.43*s,0,0,h,1.14,C.ivory,M.rock,.89);
        bell.box(3.43*s,h-.53,0,2.01,.67,2.73,C.sand,M.rock);
        bell.line([3.43*s,h-2.67,0],[1.56*s,h+.17,0],.21,C.oak,M.wood);
      }
      bell.box(0,h,0,9.37,.91,6.61,C.terra,M.wood);
      gable(bell.at(0,h+.34,0),9.16,7.17,4.66,C.ivory,0x378577);
      bell.post(0,0,h+4.77,h+7.13,.14,C.cane);
      bell.line([-.7,h+6.53,0],[.7,h+6.53,0],.13,C.cane);
      struck(bell.at(0,h-.41,.13),start-.057,k,j%2?-1:1);
      const rope=bell.at(0,h-.47,-.61).act((p,w)=>{
        const u=pulse(p,start-.111,start+.167);
        return [.39*u,0,0,0,0,.29*u];
      });
      rope.line([0,0,0],[0,-h+.99,0],.069,C.cane,M.fabric);
      rope.ring(0,1.01-h,0,.31,.38,.06,C.cane,M.fabric);
    }
  });
  function swan(m,k,head=0) {
    const x=(a,b,c)=>[a*k,b*k,c*k];
    m.orb(...x(0,.21,0),.361*k,.307*k,.73*k,C.ivory,M.matte,8);
    m.line(x(0,.27,-.41),x(0,.49,-.91),.234*k,C.paper,M.matte,.047*k);
    for(const s of both) {
      m.orb(...x(.247*s,.31,-.093),.157*k,.234*k,.57*k,C.paper,M.matte,6);
      if(m.mid)for(let j=0;j<4;j++)m.tri(x(.387*s,.37,.11),x(.364*s,.33,-.46),
        x(.397*s,.57-j*.047,-.734+.07*j),C.ivory,M.matte);
    }
    const neck=m.at(0,.39*k,.39*k,head);
    neck.tube([x(0,0,0),x(0,.19,.123),x(0,.388,.043),x(0,.529,.06),x(0,.617,.131)],.083*k,C.paper,M.matte);
    neck.orb(...x(0,.61,.189),.108*k,.119*k,.184*k,C.ivory,M.matte,7);
    neck.line(x(0,.571,.29),x(0,.543,.389),.084*k,C.ink,M.matte);
    neck.line(x(0,.553,.387),x(0,.47,.563),.078*k,C.peach,M.matte,.049*k);
    for(const s of both)neck.orb(...x(.086*s,.647,.249),.032*k,.029*k,.041*k,C.ink,M.glass,5);
    for(const s of both){
      m.quad(x(0,.041,-.38),x(s*.16,.071,-.41),x(.64*s,.037,-1.81),x(.61*s,.059,-1.89),C.foam,M.spray);
      m.tri(x(s*.46,.036,-.74),x(s*.41,.019,-.05),x(s*.57,.049,-1.14),C.foam,M.falls);
    }
  }
  scene("bled","swans",sea(16.1,7.39),m=>{
    const q=m.rng(781);
    for(const s of both){
      const rock=m.at(6.41*s,0,-8.16);
      rock.rock(0,-1.67,-.39,4.31,1.91,3.41,C.slate);
      for(let j=0;j<m.n(29,17,9);j++) {
        const stalk=rock.at(q(-3.29,3.29),.16,q(-2.01,2.21),q(0,TAU)),h=q(1.54,3.43);
        stalk.post(0,0,-.7,h,.041,C.fern,M.leaf);
        stalk.post(0,0,.81*h,h,.116,C.cedar,M.leaf);
        stalk.tri([0,.31,-.13],[0,h*.74,1.36],[0,.31,.17],C.lime,M.leaf);
      }
    }
    for(let i=0;i<5;i++){
      const side=i%2?1:-1,start=.03+.046*i,l=i<2?1.13:.77;
      const bird=m.float(p=>{
        const u=ease(p,start,.77+.043*i),bend=1.64*u*u;
        return [side*(.91+i*.37+bend),0,-5.61+15.37*u-.73*i,side*(.11+.28*u)];
      });
      swan(bird,l,side*.37);
    }
  });

  // 76. A spring-fed vortex winds a column of cherry petals upward,
  // then leaves the falling petals to the wind and the pool below.
  scene("hakone","blossoms",shore(18.9,25.1),m=>{
    m.rock(0,-3.46,-1.73,15.77,6.63,10.26,0x78605b);
    blossomTree(m.at(-3.21,2.76,-1.39),4.56,0xf294ad);
    blossomTree(m.at(5.83,2.89,-1.03),3.49,0xfab8c5);
    m.turn([[2.89,3.74,C.slate,1.46,5.61,.78],[3.91,4.11,C.iron,1.46,5.61,.78]],m.n(17,11,7),M.rock,false);
    m.post(1.46,5.61,3.89,3.93,3.11,C.surge,M.falls);
    const q=m.rng(1441);
    plume(m.at(1.43,3.93,5.61),8.36,2.18,C.foam,.04,.74);
    for(let j=0;j<6;j++) {
      const whirl=m.at(1.43,5.19,5.61).act((p,w,r,t,water)=>{
        const u=clamp((p-.053*j)/.69),size=w*pulse(u,0,1)**.46;
        const [x,z]=m.wind(water,2.31*u*u);
        return [x,12.41*sin(PI*u*.91),z,-(r?2.16:8.61)*u+.17*j,.24*u,0,size];
      });
      for(let i=0;i<m.n(32,21,11);i++) {
        const a=i*.143,r=1.53+.67*j+q(-1.11,1.16);
        const x=r*cos(a),y=q(-1.01,1.19)+.59*a,z=r*sin(a),d=q(.16,.33);
        const color=[C.rose,0xffd5e0,C.berry][(i+j)%3];
        whirl.tri([x-d,y,z],[x+.23*d,y+.03,z+d],[x+d,y+.91*d,z],color,M.leaf);
        whirl.tri([x-d,y,z],[x+d,y+.91*d,z],[x-.17*d,y+.81*d,z-d],color,M.leaf);
      }
    }
  });
  scene("hakone","gong",shore(16.3,19.1),m=>{
    m.rock(0,-2.61,0,11.96,5.61,9.23,C.slate);
    m.box(0,3.01,0,18.86,.97,9.39,0x672b19,M.wood);
    for(const s of both){
      const frame=m.at(6.87*s,3.46,0);
      frame.line([.67*s,0,0],[0,9.49,0],.51,0xc6331c,M.wood);
      frame.box(0,6.77,0,3.37,.51,5.71,C.terra,M.wood);
      lantern(frame.at(0,6.61,2.24),1.31,C.scarlet);
    }
    m.box(0,12.07,0,18.93,.89,2.71,0xb93114,M.wood);
    pagodaRoof(m.at(0,12.51,0),21.69,8.43,3.46,C.iron);
    const bell=m.at(.83,11.79,0).act((p,w,r)=>[0,0,0,0,0,(r?.048:.117)*recoil(p)]);
    for(const s of both)bell.line([1.67*s,0,0],[1.67*s,-2.91,0],.119,C.cane,M.fabric);
    bronze(bell.at(0,-4.21,0),3.36,0x36554a,C.cane);
    m.post(-4.83,2.13,3.11,8.31,.27,C.cedar,M.wood);
    const hand=m.at(-4.83,7.71,2.13).act(p=>[0,0,0,0,0,1.07*malletSwing(p)]);
    hand.line([-.61,0,0],[5.49,0,-1.38],.131,C.oak,M.wood);
    hand.orb(5.46,0,-1.21,.51,.51,.47,C.scarlet,M.fabric);
  });

  // 88. A fish basket is lowered from a waterside balcony into a tender.
  // Its lower end follows the rail's wave samples once the rope pays out.
  scene("chiloe","basket",sea(18.9,22.7,{
    layout:t=>t.difficulty==="novice"?{station:45,side:1}:null,
  }),m=>{
    for(const s of both)for(const d of both)m.post(7.11*s,-3.46+4.44*d,-3.34,6.61,.47,C.cedar,M.wood);
    m.box(0,6.18,-3.46,19.67,.81,12.61,C.oak,M.wood);
    m.box(0,10.31,-5.43,17.43,7.67,7.81,0xd18d35,M.wood);
    for(let j=-1;j<=1;j++){
      sash(m.at(j*5.31,10.61,-1.46),3.11,3.67,null,C.ivory);
      if(m.mid)for(const s of both)m.box(j*5.31+s*1.93,10.61,-1.21,.61,3.74,.17,C.pine,M.wood);
    }
    gable(m.at(0,14.01,-5.43),19.33,9.88,4.43,C.terra,C.pine);
    m.line([5.41,6.21,.91],[1.71,13.43,7.61],.41,C.cedar,M.wood);
    m.line([0,13.19,-1.76],[1.71,13.43,7.61],.38,C.oak,M.wood);
    const pulley=m.at(1.71,13.43,7.61).act(p=>[0,0,0,0,0,8.11*ease(p,.04,.466)]);
    pulley.ring(0,0,.21,.76,.76,.13,C.iron);
    pulley.line([0,-.71,.21],[0,.71,.21],.097,C.cane);
    const boat=m.craft(9.86,3.31,.54,()=>[1.16,0,7.83,PI/2]);
    const deck=boat.hull(9.86,3.31,.88,.54,C.scarlet);
    deck.at(-.39,.06,-2.31).person(C.navy,{cap:C.amber});
    const basket=deck.at(0,.06,.55).act(p=>[0,6.31*(1-ease(p,.04,.466)),0,0,0,.13*pulse(p,.081,.451)]);
    basket.turn([[0,.74,C.oak],[1.56,1.17,C.cane]],m.n(15,9,7),M.wood);
    for(let j=0;j<m.n(7,5,3);j++) {
      const y=j*1.53/(m.n(7,5,3)-1),r=.78+y*.27;
      basket.ring(0,y,0,r,r,.074,C.cedar,M.wood,true);
    }
    for(const d of both)basket.line([1.13*d,1.53,0],[0,2.91,0],.069,C.cane,M.fabric);
    m.rig([1.71,13.43,7.81],basket,[0,2.91,0],.091,C.cane);
    for(let j=0;j<5;j++)basket.at(.26*(j-2),1.49,.059*j,PI*j).fish(.86,C.steel);
  });
  scene("chiloe","dinghy",sea(19.3,10.6,{
    // On the shortest circuit moor just past the falls on this same bank.
    side:1,station:74.33,layout:t=>t.difficulty==="novice"?{station:87}:
      t.difficulty==="legend"?{station:80}:null,
    lead:t=>t.reverse&&t.difficulty==="legend"?218:undefined,
    path:p=>{
      const u=ease(p,.083,.941);
      return [-6.31+15.71*u,0,-4.26+13.41*u*u,atan2(15.71,26.82*u)];
    },
  }),m=>{
    m.box(-5.71,1.21,-8.94,15.43,.67,4.77,C.cedar,M.wood);
    for(const s of both)m.post(-5.71+6.91*s,-7.41,-3.41,2.01,.31,C.oak,M.wood);
    const boat=m.craft(6.63,2.21,.31),deck=boat.hull(6.63,2.21,.61,.31,0x209ba4);
    boat.wake(6.63,2.21,.07,.948);
    deck.box(0,.23,-.76,1.83,.21,.49,C.oak,M.wood);
    deck.at(0,.09,-.74,PI).person(C.amber,{cap:C.navy,crouch:.4,lean:.16});
    for(const s of both){
      const oar=deck.at(.83*s,.47,-.49).act((p,w,r)=>{
        const a=TAU*(r?2:4)*p;
        return [0,0,0,.67*s*sin(a)*w,0,s*(-.33-.34*cos(a)*w)];
      });
      oar.line([-.74*s,0,0],[2.46*s,0,0],.069,C.oak,M.wood);
      oar.box(2.27*s,0,0,.86,.27,.12,C.cane,M.wood);
    }
    deck.box(0,.21,1.27,1.41,.63,1.29,C.terra,M.wood);
    for(const s of both)deck.box(.49*s,.21,1.27,.14,.67,1.33,C.cane,M.wood);
  });

  // T15 · 15. A second projection swims down the straight before the
  // service tunnel. It runs against the direction of travel, so the exact
  // meeting time follows the player's speed without sampling the camera.
  function whalePass(p,w,r,ctx){
    const [x,y,z,a]=ctx.along(97-191*p,0);
    const scale=show(p,w,0,.105)*(1-ease(p,.91,1));
    return [x,y+28.8+9.39*cos(TAU*p),z,a+PI,-.176*sin(TAU*p),.21*sin(TAU*p),scale];
  }
  scene("neon","whaleFly",sky(152,54.1,{station:30,draft:2.1,aim:23,lead:87,path:whalePass}),m=>{
    const f=m.act(),aqua=0x44fff8,purple=0xb06aff;
    // Each section is elliptical. The belly and the forehead have
    // different radii so the outline survives a nearly head-on approach.
    const sections=[[-10.7,-.59,1.04,.91],[-8.26,-.46,1.58,1.43],[-4.67,-.32,2.14,2.08],
      [-1.41,.03,2.94,2.81],[3.16,.19,3.54,3.11],[6.79,.27,3.19,2.69],
      [9.47,.37,2.31,1.84],[11.74,.19,.89,.73],[12.13,.14,.13,.24]];
    const count=f.n(21,14,9);
    const pt=(row,i)=>{
      const [z,y,w,h]=row,a=TAU*i/count;
      return [w*cos(a),y+h*sin(a),z];
    };
    for(let i=0;i<sections.length;i++){
      const row=sections[i],j=i-1;
      const paint=mix(purple,aqua,i/8);
      f.ring(0,row[1],row[0],row[2],row[3],.113,paint,M.light);
      if(!i)continue;
      for(let k=0;k<count;k++){
        if(k%2===0)f.line(pt(sections[j],k),pt(row,k),.084,paint,M.light);
        f.quad(pt(row,k),pt(row,k+1),pt(sections[j],k+1),pt(sections[j],k),
          k<count/2?0x417bf6:0x64eae3,M.veil);
      }
    }
    const tail=f.at(0,-.59,-10.71).act((p,w,r)=>[0,0,0,0,(r?.171:.513)*sin(TAU*2.39*p)]);
    tail.line([0,0,0],[0,.16,-3.87],1.13,purple,M.veil,.41);
    f.tri([0,2.37,-2.14],[0,4.61,-4.41],[0,1.09,-5.39],purple,M.light);
    for(const s of both) {
      f.orb(3.21*s,.17,6.17,.29,.49,.61,C.paper,M.light);
      f.tube([[.24*s,-.41,12.01],[1.89*s,-1.01,9.43],[2.67*s,-1.16,6.61]],.131,C.ice,M.light);
      const fin=f.at(2.94*s,-1.37,2.73).act((p,w,r)=>[0,0,0,0,0,s*(-.33+.36*sin(TAU*p*1.73))]);
      fin.tri([0,0,0],[s*4.77,-.34,-5.26],[0,-.74,-3.27],0x41cdf9,M.veil);
      fin.tube([[0,0,0],[s*4.77,-.34,-5.26],[0,-.74,-3.27]],.219,C.cyan,M.light);
      tail.quad([0,0,-1.43],[3.34*s,.03,-2.27],[5.41*s,.24,-5.01],[0,.11,-3.81],purple,M.veil);
      tail.tube([[0,0,-1.43],[3.34*s,.03,-2.27],[5.41*s,.24,-5.01],[0,.11,-3.81]],.19,C.rose,M.light);
      for(let i=1;i<=5;i++)tail.line([0,.04,-1.51-.41*i],[s*i,.19,-2.54-.37*i],.11,purple,M.light);
    }
    // A streak of reflected light on the water follows the hologram.
    const reflection=m.float((p,w,r)=>{
      const [x,,z,a,,,k]=whalePass(p,w,r,m.ctx);
      return [x,.093,z,a,0,0,k];
    });
    for(let i=-5;i<=5;i++) {
      const z=1.86*i,d=3.29-.39*Math.abs(i);
      reflection.quad([-d,.06,z],[d,0,z+.41],[d*.86,0,z+.79],[-d*.81,.04,z+.41],aqua,M.veil);
    }
  });
  const midnight=0x141936,iris=0x5e46d8,hot=0xfe3aa3;
  function cityBase(m,w,d) {
    m.box(0,.27,0,w,5.47,d,C.navy,M.rock);
    m.box(0,3.16,0,w+.36,.43,d+.36,C.steel,M.metal);
    for(const s of both)m.box(0,2.19,s*d*.504,w,.21,.21,C.cyan,M.light);
  }
  scene("neon","blackout",shore(23.1,43.8,{aim:16}),m=>{
    cityBase(m,37.36,20.47);
    for(let j=-1;j<=1;j++){
      const f=m.at(11.43*j,3.31,-2.07*j*j,.13*j),h=29.47+6.48*sin(j*2.11);
      f.box(0,h/2,0,10.64,h,11.44,midnight,M.glass);
      f.box(0,h+.76,0,7.23,1.61,8.14,C.ink,M.metal);
      const rows=m.n(13,10,7),cols=m.n(5,4,3);
      const on=f.act(p=>[0,0,0,0,0,0,1-.24*ease(p,.055+.013*j,.125+.014*j)]);
      const reserve=f.act(p=>[0,0,0,0,0,0,.81+.19*ease(p,.214,.289)]);
      for(const s of both) {
        const c=j<0?C.cyan:j>0?hot:iris;
        on.line([5.29*s,.07,5.74],[5.29*s,h+.07,5.74],.173,c,M.light);
        on.box(0,h*.93,5.79*s,10.73,.63,.11,c,M.light);
        reserve.line([.27,.41,5.81],[s*1.41,2.04,5.81],.189,C.amber,M.light);
        reserve.box(4.93*s,2.71,5.79,.31,4.86,.11,C.amber,M.light);
      }
      for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
        const x=8.11*(col/(cols-1)-.5),y=h*(.09+.79*row/rows);
        const unit=col===1&&row%3===0?reserve:on;
        const shade=unit===reserve?C.amber:(col+row)%3?0x62c5e1:0x6451d6;
        unit.box(x,y,5.79,6.87/cols,h*.47/rows,.103,shade,M.light);
      }
      f.at(0,h+1.57,0).post(0,0,0,2.76,.11,C.steel);
      reserve.orb(0,h+4.41,0,.29,.37,.29,C.amber,M.light);
    }
  });

  // 36. A triangular prism at the centre of a collimated beam fans
  // the light onto seven separate receivers. No full-frame flash.
  scene("laser","prism",shore(21.3,25.9),m=>{
    cityBase(m,31.43,17.41);
    m.box(-12.31,10.36,0,4.31,14.61,4.36,midnight,M.metal);
    m.line([-12.44,13.07,.41],[-8.67,13.07,.41],1.19,C.iron,M.metal,.71);
    m.box(13.71,13.26,.41,2.46,19.73,5.77,iris,M.glass);
    m.post(-1.67,.41,2.74,7.43,1.51,C.steel,M.metal,.94);
    m.ring(-1.67,13.11,-.21,6.31,6.31,.41,iris,M.metal);
    const prism=m.at(-1.67,13.07,.41).act(p=>[0,0,0,.13*ease(p),0,1.34*ease(p,.067,.41)]);
    const vertex=(i,s)=>[4.47*cos(i*TAU/3+.21),4.47*sin(i*TAU/3+.21),s*2.41];
    for(const s of both) {
      prism.tri(vertex(0,s),vertex(1,s),vertex(2,s),0x6abcf3,M.veil);
      for(let i=0;i<3;i++){
        prism.line(vertex(i,s),vertex(i+1,s),.14,C.ice,M.light);
        if(s<0)continue;
        prism.line(vertex(i,-1),vertex(i,1),.093,C.cyan,M.light);
        prism.quad(vertex(i,-1),vertex(i+1,-1),vertex(i+1,1),vertex(i,1),C.cyan,M.veil);
      }
    }
    const beam=m.at(-8.67,13.07,.41).act((p,w)=>[0,0,0,0,0,0,show(p,w,.01,.217)]);
    beam.line([0,0,0],[7,0,0],.213,C.paper,M.light);
    const hues=[0xe63c4f,0xff8844,C.honey,C.mint,C.cyan,0x4574fa,0xb977ff];
    for(const [j,color] of hues.entries()){
      const y=2.19*(j-3);
      m.line([13.71,13.07+y,.41],[11.34,13.07+y,.41],.73,C.steel,M.metal,.47);
      const out=m.at(-1.67,13.07,.41).act((p,w)=>[0,0,0,0,0,0,show(p,w,.224,.311)]);
      out.line([0,0,0],[13.04,y,0],.149,color,M.light,.231);
      out.line([0,0,0],[13.04,y,0],.33,color,M.veil,.54);
      out.orb(13.11,y,.19,.59,.63,.69,color,M.light);
    }
  });
  scene("laser","capsule",shore(33.9,22.4,{aim:11,path:p=>{
    const u=ease(p,.031,.969);
    return [52.41*(u-.5),11.31,0,PI/2,0,2.41*u];
  }}),m=>{
    cityBase(m,61.91,13.81);
    for(let j=-4;j<=4;j++){
      const frame=m.at(j*6.66,11.31,0,PI/2),ring=Math.abs(j)===4;
      frame.box(0,-5.71,0,3.41,4.63,2.21,midnight,M.metal);
      frame.ring(0,0,0,3.94,3.94,.436,C.steel);
      if(ring)frame.line([0,0,-4.43],[0,0,4.43],4.51,iris,M.glass);
      const light=frame.act((p,w)=>{
        const u=pulse(p,.34+.074*j,.66+.074*j);
        return [0,0,0,0,0,0,.76+.24*u];
      });
      light.ring(0,0,0,3.39,3.39,.19,C.cyan,M.light);
    }
    const pod=m.act();
    pod.orb(0,0,0,1.77,1.77,4.31,0xb8edfe,M.glass);
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      pod.line([1.77*cos(a),1.77*sin(a),1.89],[1.77*cos(a),1.77*sin(a),-2.36],.148,C.cyan,M.light);
    }
    pod.ring(0,0,-3.14,1.54,1.54,.21,C.navy);
    const tail=pod.at(0,0,-3.19).act((p,w)=>[0,0,0,0,0,0,w*pulse(p,.063,.939)]);
    tail.line([0,0,0],[0,0,-9.41],1.31,hot,M.veil,.29);
    tail.line([0,0,0],[0,0,-5.13],.91,C.cyan,M.light,.19);
  });

  // 80. The skyline dissolves in eight depth bands. Each band remains
  // a three-dimensional collection of voxels even in the middle LOD.
  scene("tokyo","pixels",shore(20.3,36.4,{aim:16,returnTime:5}),m=>{
    cityBase(m,28.37,16.33);
    m.box(0,7.36,-.91,23.69,8.91,9.24,midnight,M.metal);
    for(const s of both){
      m.post(10.47*s,.14,9.86,15.43,.93,hot,M.metal,.71);
      m.line([10.47*s,15.43,.14],[6.91*s,21.14,.36],.69,hot,M.veil,2.13);
      m.box(10.47*s,7.66,3.83,.43,7.31,.29,C.cyan,M.light);
    }
    const sign=[
      "    ##    ##    ",
      "   ####  ####   ",
      "  ##  ####  ##  ",
      " ##   ####   ## ",
      "##    ####    ##",
      "    ########    ",
      "     # ## #     ",
      "        #       ",
      "       #        ",
      "        #       "
    ];
    const pieces=Array.from({length:8},(_,j)=>m.at(0,21.11,.61).act((p,w,r)=>{
      const u=ease(p,.229+.013*j,.694+.017*j),a=j*TAU/8;
      const travel=u*(r?.43:1);
      const k=1-ease(p,.64+.014*j,.877+.013*j);
      return [7.31*cos(a)*travel,8.73*sin(a)*travel,5.69*travel*sin(j*2.39),
        travel*1.41,travel*2.17*cos(a),travel*1.63,k];
    }));
    for(const [j,row] of sign.entries())for(let i=0;i<row.length;i++){
      if(row[i]!=="#")continue;
      const f=pieces[(i*3+j*5)%8];
      const hue=j<2?hot:j<5?C.cyan:iris;
      f.box((i-7.5)*1.24,(4.5-j)*1.31,1.43*sin(i*.41),1.11,1.21,.97,hue,M.light);
      if(f.mid)f.box((i-7.5)*1.24,(4.5-j)*1.31,.56+1.43*sin(i*.41),.91,.91,.29,C.paper,M.veil);
    }
    const panel=m.at(0,7.47,3.89).act(p=>[0,0,-.71*ease(p,.191,.296)]);
    for(let i=-5;i<=5;i++)panel.box(1.61*i,0,0,.91,1.07+3.89*cos(i)**2,.16,i%3?hot:C.cyan,M.light);
  });
  function skyCab(p) {
    const u=ease(p,.154,.861),h=10.72+13.11*pulse(p,.043,.983)**1.37;
    const run=47.16*(u-.5);
    return [run,h,10.36*sin(PI*u),atan2(47.16,PI*10.36*cos(PI*u)),
      -.16*sin(TAU*u),.269*sin(PI*u)];
  }
  scene("tokyo","skyTaxi",shore(35.9,32.1,{path:skyCab,aim:17,returnTime:11}),m=>{
    cityBase(m,65.41,24.49);
    for(const s of both){
      const f=m.at(23.58*s,0,0);
      f.post(0,0,2.11,8.69,6.53,midnight,M.glass,5.19);
      f.post(0,0,8.61,9.26,7.39,C.slate,M.metal,7.89);
      f.ring(0,9.31,0,6.41,6.41,.096,C.cyan,M.light,true);
      for(const q of both)f.box(2.17*q,9.33,0,.63,.1,5.76,C.ivory,M.paint);
      f.box(0,9.33,0,4.36,.1,.69,C.ivory,M.paint);
      for(let j=0;j<8;j++){
        const d=f.at(0,0,0,j*TAU/8);
        d.post(0,7.29,9.23,9.61,.189,C.amber,M.light);
      }
    }
    const cab=m.act(),shadow=m.act(p=>{
      const [x,,z,a]=skyCab(p);
      const pad=Math.abs(x)>19;
      const size=pad?1:.71;
      return [x,pad?9.39:3.43,z,a,0,0,size];
    });
    shadow.orb(0,0,0,2.11,.037,3.71,C.ink,M.veil);
    cab.orb(0,0,0,1.87,.94,3.89,0xffac20,M.paint);
    cab.orb(0,.61,-.49,1.63,1.19,2.76,midnight,M.glass);
    cab.box(0,1.89,-.61,1.34,.36,.83,C.honey,M.light);
    for(const s of both){
      cab.line([s*1.23,-1.34,-2.16],[s*1.23,-1.34,2.61],.104,C.steel);
      for(const d of both){
        cab.line([s*.91,-.41,1.31*d],[s*1.23,-1.34,1.41*d],.087,C.steel);
        cab.line([s*.71,.26,1.17*d],[s*2.79,-.17,2.21*d],.213,C.iron);
        const nacelle=cab.at(s*2.81,-.17,d*2.21);
        nacelle.ring(0,0,0,1.13,1.13,.14,C.cane,M.metal,true);
        const fan=nacelle.act((p,w,r,t)=>[0,0,0,s*d*(TAU*p*(r?3:14)+t*.91)]);
        for(let i=0;i<4;i++){
          const g=fan.at(0,0,0,i*PI/2);
          g.box(.56,0,0,.87,.087,.29,C.navy,M.metal);
        }
        fan.post(0,0,-.14,.17,.19,C.cyan,M.light);
      }
      cab.orb(.91*s,.11,3.26,.39,.27,.39,C.paper,M.light);
      cab.orb(1.29*s,.18,-2.54,.21,.23,.39,C.scarlet,M.light);
      cab.box(1.81*s,0,.21,.117,.39,2.63,midnight,M.paint);
      for(let i=0;i<5;i++)cab.box(s*1.897,.09*(i%2?1:-1),i*.46-.73,.061,.17,.217,C.paper,M.paint);
    }
  });

  // 84. A glass lift and its counterweight share a reeved cable. The
  // neighbouring tower traces a continuous helical path from plinth to roof.
  scene("jeddah","elevator",shore(18.9,47.3,{aim:19,
    lead:t=>!t.reverse&&t.difficulty==="legend"?120:undefined,
    path:p=>[0,4.73+31.48*ease(p,.12,.71),6.49]}),m=>{
    cityBase(m,27.43,18.86);
    m.box(0,22.43,-2.31,21.14,39.14,11.67,C.glass,M.glass);
    for(let j=0;j<12;j++){
      const level=m.at(0,5.11+j*3.13,-2.31);
      level.box(0,0,0,22.14,.43,12.41,C.cane,M.metal);
      if(m.mid)for(let k=-4;k<=4;k++)level.box(k*2.16,1.43,5.94,1.53,1.27,.23,
        k%3?C.navy:C.surge,M.glass);
    }
    for(const s of both){
      m.post(3.43*s,6.41,3.17,42.71,.211,C.steel);
      m.line([3.43*s,42.26,3.11],[3.43*s,42.26,7.87],.29,C.iron);
    }
    m.box(0,42.71,6.36,8.91,.69,3.33,midnight,M.metal);
    const pulley=m.at(3.46,42.33,6.38).act(p=>[0,0,0,0,0,12.31*ease(p,.12,.71)]);
    pulley.ring(0,0,0,1.46,1.46,.13,C.cane);
    pulley.line([-1.43,0,0],[1.43,0,0],.111,C.steel);
    const weight=m.act(p=>[4.93,38.67-31.48*ease(p,.12,.71),6.39]);
    weight.box(0,0,0,1.27,3.63,1.28,C.steel,M.metal);
    for(const y of [-1,.21,1.29])weight.box(0,y,0,1.34,.22,1.33,C.amber,M.paint);
    const lift=m.act();
    lift.box(0,2.38,0,6.41,4.39,3.19,midnight,M.glass);
    for(const h of [0,4.81]){
      lift.box(0,h,0,6.84,.51,4.96,C.cane,M.metal);
      lift.box(0,h,2.51,6.76,.21,.11,C.cyan,M.light);
    }
    for(let j=-1;j<=1;j++){
      const face=lift.at(j*1.99,2.41,1.67);
      face.box(0,0,0,1.91,3.61,.17,0x45719b,M.glass);
      lift.at(j*1.99,.23,1.96,.21*j).person(j?C.ivory:C.berry,{cap:C.navy});
    }
    m.rig([4.93,42.33,6.39],weight,[0,1.73,0],.093,C.cane);
    m.rig([2.01,42.33,6.39],lift,[2.01,4.96,-.09],.093,C.cane);
  });
  scene("jeddah","tracing",shore(19.3,45.9,{aim:21}),m=>{
    cityBase(m,24.31,24.31);
    m.post(0,0,3.31,39.49,7.03,midnight,M.glass,4.31);
    const edge=(u,r=1)=>{
      const a=TAU*1.92*u-1.11,d=r*(10.63-3.13*u);
      return [d*sin(a),4.61+35.33*u,d*cos(a)];
    };
    for(let i=0;i<14;i++){
      const t=i/13,k=m.at(0,4.71+35.33*t,0,TAU*1.92*t-1.11);
      k.box(0,0,0,14.31-3.31*t,.64,14.31-3.31*t,0x394765,M.glass);
      if(k.mid)for(const d of both)k.line([0,0,0],[0,0,(10.11-2.91*t)*d],.113,C.steel);
    }
    curve(m,m.n(81,54,32),u=>edge(u),.41,.41,iris,M.metal,5);
    for(let j=0;j<10;j++){
      const start=.041+j*.074;
      const runner=m.act((p,w)=>{
        const local=ease(p,start,start+.071)*w;
        return [0,0,0,0,0,0,.87+.19*local,1,.87+.19*local];
      });
      curve(runner,m.n(9,6,4),u=>edge((j+u)/10),.47,.47,j%3?C.honey:hot,M.light,5);
    }
    const spark=m.act((p,w)=>[...edge(clamp((p-.041)/.743),1.04),p*TAU,0,0,pulse(p,.014,.923)*w]);
    spark.orb(0,0,0,1.43,1.36,1.43,C.ivory,M.light);
    for(let i=0;i<6;i++)spark.at(0,0,0,TAU*i/6).line([0,0,0],[0,1.16,3.61],.38,C.honey,M.veil,.07);
  });

  // 98. Illuminated crowns open in sequence, showing the branching
  // ribs and the garden inside each funnel.
  function lightTree(m,h,shade,start) {
    m.post(0,0,.03,h*.77,2.67,midnight,M.metal,1.76);
    const n=m.n(13,9,7);
    for(let i=0;i<n;i++){
      const branch=m.at(0,0,0,TAU*i/n);
      const points=[[0,0,2.71],[0,.44*h,1.94],[0,.68*h,2.54],[0,.79*h,4.37]];
      branch.tube(points,.219,C.steel);
      if(m.mid)branch.tube(points.map(([x,y,z])=>[x,y,z+.23]),.071,shade,M.light);
    }
    const crown=m.at(0,.71*h,0).act(p=>{
      const u=ease(p,start,start+.34);
      return [0,0,0,.47*u,0,0,.29+.71*u,1-.34*u,.29+.71*u];
    });
    const petals=m.n(10,8,6),depth=m.n(7,5,4);
    for(let i=0;i<petals;i++) {
      const petal=crown.at(0,0,0,TAU*i/petals);
      const curvePoint=(u,d)=>{
        const x=d*(.37+1.51*sin(PI*u*.81));
        return [x,h*(.45*u-.19*u*u)+.68*d*d,1.13+5.73*u];
      };
      for(let j=0;j<depth;j++)for(const s of both){
        const a=j/depth,b=(j+1)/depth;
        petal.quad(curvePoint(a,0),curvePoint(a,s),curvePoint(b,s),curvePoint(b,0),
          mix(C.pine,shade,.13+.68*a),M.leaf);
      }
      curve(petal,depth,t=>curvePoint(t,0),.161,.081,shade,M.light,4);
      if(i%2===0)petal.orb(0,h*.27,6.69,.44,.49,.43,shade,M.light,5);
    }
    crown.ring(0,h*.17,0,3.77,3.77,.16,C.steel,M.metal,true);
  }
  // On the shortest loop the central pool is already occupied. Put the
  // garden and the mooring mast on the two outer promenades of the bay.
  scene("singapore","bloom",shore(29.9,39.6,{aim:17,returnTime:9,
    layout:t=>t.difficulty==="novice"?{station:46,side:1}:null
  }),m=>{
    cityBase(m,46.13,21.34);
    for(let j=-1;j<=1;j++){
      lightTree(m.at(j*14.19,3.31,1.74-3.74*j*j),31.47-7.43*j*j,
        [hot,C.cyan,C.mint][j+1],.192+.097*j);
    }
  });
  // This commuter blimp links two mooring towers on the bay, away
  // from the high, free-orbiting collection airship near the entrance.
  function bayFlight(p) {
    const u=ease(p,.031,.971),q=sin(PI*u);
    return [-23.74+47.48*u,20.11+11.87*q,9.43*q*q,
      atan2(47.48,18.86*PI*q*cos(PI*u)),-.166*sin(TAU*u),.147*q];
  }
  scene("singapore","airship",shore(46.1,41.9,{path:bayFlight,aim:24,returnTime:14,
    layout:t=>t.difficulty==="novice"?{station:75,side:1}:null
  }),m=>{
    for(const s of both){
      const f=m.at(37.71*s,0,0);
      f.post(0,0,-2.61,4.71,7.11,midnight,M.metal,4.67);
      f.post(0,0,4.21,17.94,2.41,C.glass,M.glass,1.41);
      f.post(0,0,17.63,18.61,2.59,C.cyan,M.light,1.99);
      f.post(0,0,18.47,20.21,.23,C.steel);
      f.line([0,20.11,0],[-1.46*s,20.11,0],.21,C.steel);
      f.post(0,0,20.21,20.54,.21,C.amber,M.light);
      for(const d of both)f.line([0,5.33,4.01*d],[0,17.81,1.41*d],.123,C.steel);
    }
    const f=m.act();
    const rows=[[-12.21,0,.54,.51,C.cyan],[-9.73,0,1.91,1.71,iris],[-4.67,0,3.81,3.43,C.ivory],
      [2.41,0,4.39,3.89,C.ivory],[7.13,0,3.96,3.41,C.cane],[10.61,0,2.47,2.16,C.ivory],
      [12.41,.03,.43,.36,C.ivory]];
    flightBody(f,rows,m.n(21,14,9));
    for(let j=0;j<m.n(12,9,6);j++){
      const a=j*TAU/m.n(12,9,6);
      f.tube(rows.map(([z,y,w,h])=>[w*cos(a),h*sin(a),z]),.061,C.cane,M.fabric);
    }
    for(const s of both){
      f.quad([s*1.41,-.39,-10.51],[s*4.71,-.31,-12.13],[s*4.39,.11,-9.41],
        [s*.61,.03,-6.11],iris,M.fabric);
      f.quad([0,s*1.79,-7.21],[0,s*4.54,-8.41],[0,s*4.61,-12.31],[0,0,-11.41],C.cyan,M.fabric);
      f.line([s*1.16,-5.27,-1.91],[s*2.99,-4.89,-1.91],.24,C.iron);
      f.line([s*3.13,-4.89,-.82],[s*3.13,-4.89,-2.67],.41,C.navy);
      airscrew(f.at(s*3.13,-4.89,-2.67,PI),1.31,7*s);
      for(const d of both)f.line([1.13*s,-4.89,2.21*d],[2.46*s,-1.92,5.41*d],.083,C.steel);
    }
    f.at(0,-6.81,.39).cabin(2.94,2.41,7.71,C.ivory,C.glass);
    const shadow=m.float(p=>{
      const [x,y,z,a]=bayFlight(p);
      return [x,.067,z,a,0,0,1-.19*(y-20)/12];
    });
    shadow.orb(0,0,0,4.16,.071,11.67,C.navy,M.veil);
  });

  Object.assign(SeaRace.sceneryKit.vignettes,{
    crest,adobe,rosette,facets,lantern,flock,swan
  });
})();
