(() => {
  "use strict";
  const {shore,TAU,M,tint,mix,palm}=SeaRace.sceneryKit;
  const {atlas,stucco,ashlar,tile,brick,rubble,turf,both}=shore;
  const {cos,sin,abs,min,max,PI}=Math;
  const bark=0x5c4232,basalt=0x475159,sand=0xdfbd8b;
  const pine=0x295241,fern=0x647a36;
  const ore=0xad5a35,chalk=0xeddbc5,jade=0x468f74;
  const limestone=0x9b947f;
  const pick=(q,colors)=>colors[Math.floor(q(0,colors.length))];

  // Break the skyline with tilted sections of the same formation. All
  // sections share the long faults, but differ in their smaller fissures.
  function spurs(m,q,r,h,kind,near){
    const cove=kind==="fan"||kind==="amber",dry=kind==="copper";
    const snow=kind==="cedar"&&h>66,cloud=kind==="gust";
    const anchor=(cove?.29:.17)*r*q(-1,1);
    const rock=tint(kind==="amber"?0xaf6841:dry?0x9f4f33:cove?limestone:cloud?0x718078:0x697077,q(.87,1.12));
    const a=kind==="amber"?0xe2a752:dry?0xb75c2f:cove?0x60843d:0x457251;
    const wood=kind==="amber"?0xc39446:dry?0x7d803b:cloud?0x7aaa49:pine;
    const count=near?3:2;
    for(let i=0;i<count;i++){
      const s=i===0?0:i===1?1:-1;
      const x=s?s*r*q(.39,.55):0,z=s?q(-.11,.12)*r:0;
      const height=(s?q(.28,.89):1)*h;
      const radius=min(r*.958-abs(x),r*(s?.437:cove?.648:dry?.832:.945));
      const b=m.at(x,0,z,q(-.45,.45)),lean=anchor*(s?.34:.86);
      const n=near&&!s?15:s?8:12;
      const level=q(.69,.85),phase=q(0,TAU),tilt=q(-.14,.11);
      const cuts=Array.from({length:n},(_,j)=>{
        const u=(j+q(-.22,.22))*TAU/n;
        const bump=q(.869,1.01)+.047*cos(u*3+phase);
        return {x:cos(u)*bump,z:sin(u)*bump*.79,bedding:tilt*cos(u)+.03*sin(u*3+phase),
          light:q(.79,1.121),fracture:q(-.15,.095)};
      });
      const ring=(y,w,c,rough=0)=>cuts.map(p=>{
        const f=max(0,y),d=radius*(w+rough*p.fracture);
        return [p.x*d+f*lean,y<0?-3.7:height*f*(1+p.bedding+p.fracture*rough),
          p.z*d+.13*radius*sin(f*1.41),tint(c,p.light)];
      });
      const dark=mix(rock,0x293d49,.54);
      const foot=ring(.061,cove?.752:.927,dark,.31);
      const waist=ring(.241,cove?.729:dry?.832:.737,mix(wood,rock,.65),.641);
      b.skin([ring(-1,.855,dark),foot,waist],M.rock);
      let crest;
      if(cove){
        // Undercut at the old water level, fluted drainage grooves,
        // grey bedding and a narrow, vegetated rim.
        crest=ring(level,.528,tint(rock,1.09),.806);
        b.skin([waist,ring(.30,.838,rock,.79),ring(.342,.819,tint(rock,.81),.81),
          ring(.39,.76,rock,.747),ring(level*.86,.657,rock,.823),crest],rubble,false);
      }else if(dry){
        // Rust-red rock lies over a seam of malachite. Strata dip down
        // towards one side, then meet the alternating scree slopes.
        crest=ring(level,.621,rock,.39);
        b.skin([waist,ring(.369,.78,ore,.45),ring(.439,.756,tint(ore,.8),.448),
          ring(.487,.713,mix(rock,jade,.79),.37),ring(.541,.68,sand,.51),
          ring(.579,.73,rock,.416),crest],M.rock,false);
      }else{
        crest=ring(level,.34,mix(rock,wood,.33),.612);
        b.skin([waist,ring(.389,.671,wood,.91),ring(.516,.597,rock,.82),crest],M.rock);
      }
      const top=ring(.955,cove?.308:dry?.46:.163,snow?0xe1e7f2:dry?sand:a,.615);
      if(cove){
        // Narrow, eroded gullies below the crown. Tie the moss to the
        // actual slope instead of drawing a flat strip round the summit.
        const apron=top.map(([x,y,z],i)=>{
          const p=crest[i],t=q(.16,.88);
          return [p[0]+(x-p[0])*t,p[1]+(y-p[1])*t,p[2]+(z-p[2])*t,tint(wood,q(.61,1.14))];
        });
        b.skin([crest,apron],M.rock,false);
        b.skin([apron,top],turf);
        if(!s){
          for(let j=0;j<n;j+=3){
            const [x,y,z]=crest[j],d=min(height*.073,radius*.08),rake=x*.107;
            b.turn([[y-d*2.39,d*.711,rock,x,z],[y-.39*d,d*1.12,rock,x+rake,z],
              [y+.031*d,d*.832,tint(rock,1.153),x+rake,z],
              [y+d*.089,d*.659,wood,x+rake,z]],5,M.rock,false);
          }
        }
      }else b.skin([crest,top],snow?M.snow:dry?M.rock:turf);
      b.cap(top,[lean,height,.109*radius,snow?0xffffff:dry?sand:tint(wood,1.11)],snow?M.snow:dry?M.sand:turf);
      if(!dry&&height>9){
        // Narrow spruce tips, windswept forest and limestone scrub occupy
        // different heights, always rooted in the section itself.
        const layer=cove?top:waist,density=s?3:near?11:8;
        for(let l=0;l<density;l++){
          const [px,py,pz]=layer[Math.floor(l*n/density)];
          const v=min(radius*.48,height*.291,q(3,10.8));
          const rake=cloud?v*.34:q(-.13,.13)*v;
          const leaf=tint(wood,q(.78,1.37)),w=v*(cove?.405:.219);
          if(cove){
            const side=w*q(.83,1.36),dy=v*q(.197,.423);
            b.turn([[py-v*.25,w*.48,tint(leaf,.71),px,pz],[py+dy*.371,side,leaf,px,pz,.717],
              [py+dy,w*.373,tint(leaf,1.21),px+rake,pz,.815]],5,50);
            if(l%3===0){
              const j=b.at(px+rake,py+dy*.52,pz);
              j.rod([0,-dy*.49,0],[rake*.67,dy*.904,-w*.652],w*.082,w*.042,bark,M.wood,3);
              j.turn([[dy*.643,w*.573,leaf,rake*.62,-w*.652],
                [dy*1.116,w*.379,tint(leaf,1.13),rake,-w*.581]],4,50);
            }
          }else{
            b.turn([[py-v*.132,w,leaf,px,pz],[py+v,w*.019,tint(leaf,1.34),px+rake,pz]],5,50,false);
          }
        }
      }
    }
  }

  // Limestone bridges are open right through the rock. The intrados and
  // the top of each span follow independent, slightly twisted contours.
  function lintel(m,q,r,h,warm){
    const c=warm?0xcb7d49:0x978e73;
    const n=15;
    const a=m.at(0,0,0,q(-.49,.49)),slope=q(-.124,.124);
    const top=warm?0xeeba60:fern,delta=q(.14,.31);
    const samples=[];
    for(let i=0;i<=n;i++){
      const u=i/n*2-1;
      const arch=Math.sqrt(max(0,1.012-u*u))*(1+.127*u);
      const x=.805*u*r,shift=r*(.063*sin(u*4)+.04),thick=r*q(.158,.24);
      const y=h*(.077+.591*arch+slope*u);
      const cap=y+h*(delta+.167*abs(u)+q(.012,.111));
      const profile=[
        [x,y,shift+thick*.7,tint(c,.52)],
        [x,cap*.91+y*.09,shift+thick,tint(c,q(.83,1.15))],
        [x,cap,shift+thick*.461,top],
        [x,cap*.972,shift-thick*.47,tint(top,1.2)],
        [x,y+.75*(cap-y),shift-thick,c],
        [x,y,shift-thick*.82,tint(c,.59)]
      ];
      if(i){
        const prev=samples[i-1];
        for(let j=0;j<6;j++){
          const k=(j+1)%6;
          a.quad(prev[j],profile[j],profile[k],prev[k],null,j===2&&!warm?turf:M.rock);
        }
      }
      samples.push(profile);
    }
    for(const s of both){
      const x=s*.698*r,w=.278*r;
      const y=h*(.68+slope*s);
      const col=tint(c,q(.72,.93));
      a.turn([[-3,w,col,x,0],[.071*h,w*.913,tint(c,.63),x,0],[.143*h,w*.827,c,x-.031*r*s,0],
        [.221*h,w,c,x,-.021*r],[.263*h,w*.966,col,x,-.016*r],
        [y*.77,w*.941,tint(c,1.1),x,0],[y,w*.606,top,x-.065*r*s,0]],10,rubble,false);
      for(let j=0;j<3;j++){
        const d=q(.059,.122)*r,z=q(.13,.21)*r;
        const u=x+q(-1,1)*.081*r,height=h*q(.23,.419);
        a.turn([[-1.39,d,col,u,z],[.32*height,d*1.39,c,u,z],[height,.65*d,top,u,z]],6,rubble,false);
      }
    }
  }

  function window(m,x,y,z,w,h,color,material){
    m.quad([x-w,y,z],[x+w,y,z],[x+w,y+h,z],[x-w,y+h,z],color,material);
  }
  function hip(m,y,w,d,h,c,sweep){
    const high=y+h,r=w*(sweep?.608:.371);
    const line=(x,z)=>[x*w,y+(sweep?.12*h:0),z*d];
    const left=line(-1,1),right=line(1,1),a=line(-1,-1),b=line(1,-1);
    const u=[-r,high,0],v=[r,high,0];
    m.quad(left,right,v,u,c,tile);
    m.quad(b,a,u,v,tint(c,.83),tile);
    m.tri(a,left,u,tint(c,.87),tile);
    m.tri(right,b,v,tint(c,1.08),tile);
    m.box(0,y+.045*h,0,w*2,.186*h,d*2,tint(c,.628),M.wood);
    m.box(0,high,0,r*2.18,h*.122,d*.152,tint(c,1.23),tile);
  }

  // A waterside facade uses its own floor pitch. Upper balconies cast a
  // dark line under the eave. A few night windows break up the shutters.
  function verandah(m,q,w,d,h,pagod,near){
    const col=tint(pagod?pick(q,[0xad6741,0xe6b77c,0x927c61,0xf5bd82,0x779a83]):
      pick(q,[0xe6cf9b,0xf2bc81,0xd97542,0x90bba3,0xe2a451]),q(.87,1.06));
    const roof=tint(pagod?pick(q,[0x395555,0x8c3623,0x36726d]):0xa43721,q(.8,1.19));
    const floors=min(9,max(1,Math.round(h/3.94)));
    const pane=tint(pagod?0x293d41:0x364b49,q(.79,1.23));
    const pitch=h/floors,bay=min(6,max(2,Math.floor(w*.68)));
    const post=pagod?0x894627:0xffe6c6;
    m.box(0,h*.5-.17,0,2*w,h+.34,2*d,col,stucco);
    m.box(0,.27,0,w*2.14,.86,d*2.108,tint(col,.65),ashlar);
    for(let j=0;j<floors;j++){
      const y=pitch*j;
      const frame=m.at(0,y,d,0);
      m.box(0,y+pitch*.946,0,w*2.071,pitch*.061,d*2.143,tint(col,1.117),stucco);
      for(let f=0;f<bay;f++){
        const s=(2*f+1)/bay-1;
        const lit=q()<.21;
        window(frame,s*w,.197*pitch,.035,.568*w/bay,pitch*.564,
          lit?0xffba57:pane,lit?M.light:M.glass);
        if(near&&j===0){
          window(frame,s*w,.203*pitch,.06,.048*w/bay,pitch*.562,post,M.wood);
          for(const side of both)window(frame,(s+side*.716/bay)*w,.208*pitch,.071,
            .127*w/bay,pitch*.559,tint(roof,.81),M.wood);
        }
      }
      if(near){
        for(const s of both){
          const side=m.at(s*w,0,0,s*PI/2);
          for(const k of both)window(side,k*d*.49,y+.234*pitch,.044,.243*d,.461*pitch,pane,M.glass);
        }
      }
      if(j===0||j===floors-1){
        const trim=tint(post,q(.69,.93));
        const e=pitch*.887,span=near?3:2,overhang=min(d*.427,w*.23);
        frame.quad([-w,e,0],[-w,e*.88,overhang],[w,e*.88,overhang],[w,e,0],roof,tile);
        window(frame,0,e*.81,overhang,w,.072*e,trim,M.wood);
        for(let l=0;l<=span;l++){
          window(frame,w*(l/span-.5)*1.937,0,overhang*.91,w*.029,e*.921,trim,M.wood);
        }
      }
    }
    hip(m,h,w*1.117,d*1.183,min(w*.619,h*.28),roof,pagod);
  }
  function chhatri(m,q,r,h,pagoda){
    const wall=pagoda?0xa64c2c:0xe9ca92;
    const silk=pagoda?0x395c57:0xb45e41,brass=0xffc246;
    const levels=pagoda?max(3,Math.floor(h/9)):2;
    const pitch=h*(pagoda?.853:.704)/levels;
    for(let i=0;i<levels;i++){
      const w=r*(1-.47*i/(levels-1)),y=i*pitch;
      const p=m.at(0,y,0);
      p.box(0,.474*pitch,0,w*1.41,pitch*.99,w*1.41,wall,brick);
      for(let j=0;j<4;j++){
        const face=p.at(0,0,0,j*PI/2);
        for(const s of both)window(face,w*.337*s,pitch*.293,w*.711,w*.178,pitch*.49,
          q()<.22?0xffce62:0x392c22,M.glass);
      }
      hip(p,pitch*.79,w,w,pitch*.301,silk,pagoda);
    }
    const a=levels*pitch;
    if(!pagoda){
      m.turn([[a,.612*r,silk],[a+.073*h,.698*r,0xcb8d51],[a+.161*h,.502*r,0xe6b468],
        [a+.24*h,.093*r,brass]],9,tile);
    }
    m.turn([[(pagoda?.891:.931)*h,r*.107,brass],[h,r*.019,brass]],5,M.metal);
  }

  function market(m,q,r,h,near,delta){
    const foundation=max(.69,min(3,h*.086));
    const stone=mix(0x725743,basalt,q());
    const steps=delta?2:5;
    const banks=Array.from({length:steps+1},(_,j)=>{
      const t=j/steps;
      return [foundation*t,r*(.925-t*.166),tint(stone,1+t*.31),0,0,.734];
    });
    m.turn([[-3,.893*r,basalt,0,0,.731],...banks],12,ashlar,false);
    const block=m.at(0,foundation,0,q(-.29,.29));
    const nightTall=h>49||h>17&&q()<.466;
    const body=min(15.75,r*.373);
    const gates=nightTall?3:near?4:3;
    const width=1.334*r/gates,depth=body*.39;
    for(let i=0;i<gates;i++){
      const x=width*((i+.5)-gates*.5),d=depth*q(.68,1.08);
      const y=q(.295,.71)*min(r*.78,h);
      const a=block.at(x,0,depth*.714+q(-1,1),q(-.06,.07));
      verandah(a,q,width*.45,d,min(y,max(4,h-.62)),delta,near);
    }
    const rear=block.at(0,0,-r*.269);
    if(nightTall)chhatri(rear,q,min(9.2,r*.204),h*.953,delta);
    else verandah(rear,q,r*.39,r*.196,h*.719,delta,false);
    if(near){
      // A landing, low cloth sunshades and the steps down to the water.
      const color=pick(q,[0xe68c37,0x52847a,0xc96a35,0xfbce6b]);
      const jetty=block.at(0,0,r*.506);
      for(let j=0;j<5;j++){
        const width=r*(.432-j*.046);
        jetty.box(0,-foundation*.103-j*foundation*.222,.81*j,width,foundation*.286,.943,sand,ashlar);
      }
      for(const s of both){
        const reach=min(3,r*.107);
        const a=jetty.at(r*.314*s,-.308,-r*.089,q(-.21,.21));
        for(const side of both)a.box(reach*.93*side,1.27,0,.174,3.8,.162,bark,M.wood);
        for(let j=0;j<4;j++){
          const x=(j*.5-1)*reach;
          const c=j%2?chalk:color;
          a.quad([x,3.07,-1],[x,2.52,1.21],[x+reach*.5,2.52,1.21],[x+reach*.5,3.07,-1],c,M.fabric);
          window(a,x+reach*.25,2.318,1.209,reach*.25,.205,c,M.fabric);
        }
      }
    }
  }

  // Willow boughs arc towards the water instead of growing straight
  // through the bank. The roots follow the true edge of each island.
  function willow({m,q,r,h,lod,rows,perch,clump}){
    if(!lod||h>19||r<7)return;
    const t=perch(m,rows,4,q,.072,.46);
    const v=min(r*.46,9.43),lean=.124*v;
    t.rod([0,-1.43,0],[lean,.609*v,0],v*.069,v*.039,bark,M.wood,7);
    for(let i=0;i<6;i++){
      const a=i*TAU/6+q(-.23,.23),x=cos(a),z=sin(a);
      const high=v*q(.65,.97),width=v*q(.31,.47);
      const u=lean+x*width,w=z*width,green=mix(0x35633b,0xacc042,q());
      t.rod([lean*.64,v*.387,0],[u,high,w],v*.043,v*.014,bark,M.wood,5);
      clump(t,q,u,high,w,v*.231,v*.163,green,false);
      for(let j=-2;j<=2;j++){
        const d=q(.31,.66)*v,s=.086*j*v;
        const x1=u+x*v*.09-z*s,z1=w+z*v*.09+x*s;
        const x2=u+x*v*.211-z*s,z2=w+z*v*.211+x*s;
        const c=tint(green,q(.69,1.04));
        const l=.052*v;
        t.quad([x1-z*l,high,z1+x*l],[x2-z*l*.81,high-d*.4,z2+x*l*.81],
          [x2+z*l*.81,high-d*.4,z2-x*l*.81],[x1+z*l,high,z1-x*l],c,50);
        t.tri([x2-z*l*.81,high-d*.4,z2+x*l*.81],[x2-.03*v,high-d,z2],
          [x2+z*l*.81,high-d*.4,z2-x*l*.81],tint(c,.889),50);
      }
    }
  }

  function oreVein({m,q,r,h,lod,rows,shelf}){
    if(!lod||r<9)return;
    const n=rows[0].length;
    const w=min(.72,h*.026),first=Math.floor(q(0,n));
    for(let i=0;i<3;i++){
      const band=rows[3+i*2];
      const start=(first+Math.floor(n*.31*i))%n;
      shelf(m,q,band,start,Math.floor(n*q(.27,.538)),w,w*.93,
        [jade,0x4ea894,0xd78e50][i],0x383c31);
    }
  }

  function mills(m,q,r){
    // Pithead tanks and pipes in front of the copper lode.
    const s=m.at(0,0,r*.63);
    const pipe=0x9a6f4f,iron=0x5e6060;
    for(let j=-1;j<2;j++){
      const x=j*r*.151,w=.069*r,h=r*q(.215,.47);
      s.turn([[-2,w,basalt,x],[h*.76,w,iron,x],[h*.83,w,0xe5c9a1,x],
        [h*.926,w,iron,x],[h,w*.462,ore,x]],8,M.metal);
    }
    for(const z of [.083,.146]){
      const y=r*z;
      s.rod([-.189*r,y,r*.084],[.193*r,y,r*.084],.19,.19,pipe,M.metal,6);
      for(const sign of both){
        s.rod([r*.171*sign,-1,r*.084],[r*.171*sign,y,r*.084],.189,.189,iron,M.metal,5);
      }
    }
  }

  function levee(m,q,r,world,delta){
    const green=mix(pine,fern,q()),scale=min(8.7,r*.31);
    m.turn([[-3,r*.744,basalt,0,0,.68],[.16,r*.809,0x765540,0,0,.735],
      [1.32,r*.673,0x957151,0,0,.75],[1.7,r*.597,green,0,0,.731]],11,turf);
    const shade=pick(q,[0x548637,0x336344,0x72954b]);
    for(let i=0;i<5;i++){
      const x=r*(i-2)*.213,z=q(-.21,.19)*r;
      const t=m.at(x,1.51,z,q(-.43,.43)),h=scale*q(.617,1.46);
      if(i===2&&delta){
        palm(t,h*1.41,q);
        continue;
      }
      t.rod([0,-1,0],[.16*h,h,0],.091*h,.029*h,bark,M.wood,5);
      const leaf=tint(shade,q(.74,1.31));
      t.turn([[h*.47,h*.203,green,.116*h],[h*.901,.56*h,leaf,.15*h],
        [h*1.235,.374*h,tint(leaf,1.19),.19*h]],7,50);
    }
    const a=m.at(0,.3,r*.544);
    a.box(0,.39,0,r*.709,.262,1.68,bark,M.wood);
    for(let i=-2;i<=2;i++)a.box(i*r*.161,-.47,.647,.247,3.83,.247,bark,M.wood);
    a.box(0,1.29,.657,r*.734,.126,.163,0xc8996b,M.wood);
    world.quay(m,r*.77);
  }

  function river(id,sky){
    const delta=id==="delta";
    atlas.panorama([id],{
      count:36,sky,
      quay(m,q,r,biome,i,lod,world){
        if(biome!=="marina"||i%4===0)return false;
        market(m,q,r,q(9,delta?20:14),true,delta);
        world.quay(m,r*.88);
        const scale=min(8.421,r*.467);
        for(const s of both){
          const tree=m.at(s*r*.548,.517,r*.273,s*PI*.485);
          palm(tree,scale*q(.679,1.043),q,lod===2);
        }
        return true;
      },
      far(m,q,r,h,i){
        if(i%4===0||h<8)spurs(m,q,r,h,"gust",false);
        else market(m,q,r,h,false,delta);
      },
      middle(m,q,r,d,world,k){
        if(world.vista&&d/world.track.length<abs(world.track.venue.bend)*.01)return false;
        if(q()<.32){
          levee(m,q,r,world,delta);
          return true;
        }
        market(m,q,r,k*q(12,delta?37:22),true,delta);
        world.quay(m,r*.83);
        return true;
      }
    });
  }
  function highland(id,sky){
    const cave=id==="fan"||id==="amber";
    const copper=id==="copper";
    atlas.panorama([id],{
      sky,count:copper?27:30,
      far(m,q,r,h,i){
        if(cave&&i%6===1&&h>27)lintel(m,q,r,h,id==="amber");
        else spurs(m,q,r,h,id,false);
      },
      middle(m,q,r,d,world,k){
        if(q()<(copper?.21:cave?.46:.27))return false;
        const y=k*q(12,cave?46:32);
        if(cave&&q()<.218&&y>16)lintel(m,q,r,y,id==="amber");
        else{
          spurs(m,q,r,y,id,true);
          if(copper&&q()<.47)mills(m,q,r);
        }
        world.quay(m,r*.78);
        return true;
      }
    });
  }
  river("delta",[39,65,56,31,76,45,68,31]);
  river("backwater",[20,6,26,38,13,35,22,9]);
  highland("fan",[44,86,92,63,29,51,62,108]);
  highland("cedar",[44,72,104,68,31,52,64,87]);
  highland("copper",[44,84,38,24,17,22,51,27]);
  highland("gust",[26,15,56,28,27,13,10,8]);
  highland("amber",[65,64,111,85,79,53,61,46]);
  atlas.ecology(["fan","amber"],{});
  atlas.ecology(["delta","backwater"],{pine:willow,coast:willow});
  atlas.ecology(["copper"],{canyon:oreVein});
})();
