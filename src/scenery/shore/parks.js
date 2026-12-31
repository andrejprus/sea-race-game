(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const { TAU, M, stream, tint }=k;
  const { bank, frame, pick, leaves, both, ashlar, turf, adult, seat, light, coat, elm, crown,
    sprays, terrace, slate }=k.shore;
  const colors=[0xf1d4a9,0xc17b4e,0xd3c78f,0xe3e6ba,0xb55b42,0xf5ebca,0x93aaad];
  const tiles=[0x903521,0x923f27,0xd36930,0x914531,0x454954,0x78504a];
  const pines=[0x2a5535,0x396946,0x325b36,0x315640,0x487846,0x475f36];

  function spot(world,t,d,turn=0,side=world.outside) {
    return world.frame(t*world.track.length).at(d*side,0,0,turn-side*TAU/4);
  }

  function birch(m,q,h) {
    const bark=0xdbd9be;
    const axis=t=>[h*.058*Math.sin(t*2.7),h*t,h*t*.061];
    const leaf=pick(q,[0x97a73e,0x66852e,0x839839,0xabb944]);
    m.rod(axis(-.03),axis(.36),h*.017,h*.012,bark,M.matte,6);
    m.rod(axis(.36),axis(.77),h*.012,h*.005,bark,M.matte,5);
    for(let i=0;i<8;i++){
      const along=q(.017,.33),r=h*(.017-.011*along);
      m.rod(axis(along),axis(along+q(.003,.012)),r,r*.986,0x4c4940,M.wood,5);
    }
    for(let i=0;i<5;i++){
      const t=i*.101+.373,a=i*2.4,r=h*q(.12,.21)*(1-i*.11);
      const x=Math.sin(a)*r+.05*h,y=h*(t+.173),z=Math.cos(a)*r;
      m.rod(axis(t),[x,y,z],h*.009,h*.003,0x655343,M.wood,4);
      crown(m,q,x,y,z,h*.125,h*.182,leaf,5);
      sprays(m,x,y,z,h*.131,h*.221,leaf,9);
    }
  }

  // Concentric tiers have drooping, interrupted tips. Darker lower boughs
  // show through gaps in the sunlit outer needles.
  function spruce(m,q,h,w,leaf,near=1) {
    const n=near?10:7, phase=q(0,TAU),count=near?6:4;
    m.rod([0,-.7,0],[.02*h,h*.918,0],h*.016,h*.004,0x705238,M.wood,5);
    for(let j=0;j<count;j++){
      const f=j/count,y=h*(.21+f*.761),x=f*h*.021,r=w*(1-.727*f);
      const tips=[],hub=[x,Math.min(h,y+h*(.25-.041*f)),0];
      for(let i=0;i<=n;i++){
        const a=i*TAU/n+phase+j*1.152;
        tips.push([x+r*Math.cos(a)*q(.84,1.15),y-h*q(.003,.064),r*Math.sin(a)*q(.87,1.13)]);
      }
      tips[n]=tips[0];
      for(let i=0;i<n;i++){
        const p=tips[i],b=tips[i+1];
        const c=tint(leaf,q(.63,1.12)+f*.27);
        if(near){
          const end=[(p[0]+b[0])*.42,y+.039*h,(p[2]+b[2])*.42];
          m.tri(p,end,hub,c,50);
          m.tri(end,b,hub,tint(c,.87),50);
          if(!(i%2))m.tri(p,b,[x,y+.01*h,0],tint(c,.49),50);
        }else m.tri(p,b,hub,c,50);
      }
    }
  }

  function reeds(m,q,n,h,clay=0x9b6227) {
    for(let i=0;i<n;i++){
      const x=q(-2.51,2.51),z=q(-.73,.63),r=q(.55,1.32)*h;
      const x1=x+q(-.21,.36);
      const a=[x,-.51,z],b=[x1,r,z+.117];
      const c=pick(q,[0x819532,0x987534,0xc1944e,0x65772c]);
      m.tri(a,[x+.139,.26*r,z+.083],b,c,M.leaf);
      m.tri(a,[x-.09,.35*r,z-.13],[x1-.27,.82*r,z],tint(c,.87),M.leaf);
      if(i%4===2)m.rod(b,[x1+.046,r+.293,z+.135],.064,.051,clay,M.wood,4);
    }
  }

  function blooms(m,q,r,color,n=18) {
    for(let i=0;i<n;i++){
      const a=i*2.4,u=q(.12,r),x=Math.sin(a)*u,z=.73*Math.cos(a)*u,y=q(.29,.69);
      m.tri([x,0,z],[x+.154,y*.49,z+.023],[x,y,z],0x52822b,M.leaf);
      m.tri([x-.177,y+.051,z],[x+.163,y+.13,z],[x,y-.171,z-.03],color,M.leaf);
      m.tri([x,y+.13,z-.17],[x,y+.031,z+.15],[x,y-.1,z],tint(color,.86),M.leaf);
    }
  }

  function rocks(m,q,r,n=5) {
    for(let i=0;i<n;i++){
      const x=q(-r*1.4,r*1.4),z=q(-r*.47,r*.71),size=q(.23,1)*r;
      const c=pick(q,[0x7d7770,0x8c827d,0x807f76,0xb4a69a,0x76706c]);
      const p=m.at(x,-.15*size,z,q(0,TAU));
      p.turn([[-size*.63,size*.89,tint(c,.62)],[.24*size,size,c,0,0,.73],
        [.76*size,size*.58,tint(c,1.15),.17*size,.107*size,.79]],6,M.rock,false,true);
    }
  }

  // Use one contour for the channel and a different, ragged profile on
  // each bank. Both profiles have a high-water mark, a footpath, and a
  // raised terrace for buildings. The infield is closed at the centre.
  function lakeside(world,options={}) {
    const { level=3.12,trees=.77,evergreen=.24,town=.21,walk=true,rocksAt=.12,
      beach=false,waterline=0x797039,grass=0x849f48,path=0xc9ad89,skip,edge,plaza }=options;
    const m=world.base;
    const terrain=stream(world.seed+124618);
    for(const side of both){
      const outer=side>0,count=outer?181:88,q=stream(world.seed+52171*side);
      const points=bank(world,side,count);
      // Widen a sheltered bay without changing the course, the buoys or
      // the opposite bank. The path and every tree follow the new contour.
      if(outer && options.bay)points.forEach((at,i)=>{
        const [x,,z]=at(0,0),d=options.bay(x,z);
        if(d>0)points[i]=(offset,y)=>at(offset+d,y);
      });
      const station=(i,d,y)=>points[(i+count)%count](d,y);
      const base=points.map((at,i)=>{
        const angle=i*TAU/count;
        const s=Math.sin(6*angle+side)*.51+Math.sin(11*angle+.4)*.26;
        const foot=.89+s*.78+q(-.33,.27),lip=q(.51,.89),p=.64*level+.21;
        const shore=beach?0xe4c98a:waterline;
        const rows=[
          [0,-5],[foot,-.33,0x76674d,M.sand],[foot+.81,.38,shore,beach?M.sand:turf],
          [3.59+foot,lip,beach?0xe7d29d:grass,beach?M.sand:turf],
          [7.6+s,p,beach?0xe7cd97:grass,beach?M.sand:turf],
          [7.92+s,p+.076,walk?0xe7d5b6:grass,walk?ashlar:turf],
          [11.77+s,p+.076,walk?path:grass,walk?ashlar:turf],
          [12.1+s,p,walk?0xe4d8c6:grass,walk?ashlar:turf],
          [16.2,level,grass,turf],[outer?68:22,level,grass,turf],
        ];
        if(outer)rows.push([114,level+q(1.6,5.9),grass,turf],[278,q(12,28),0x6a873e,turf]);
        return rows.map(([d,y,c,mat])=>[at(d,y),c,mat]);
      });
      for(let i=0;i<count;i++){
        const a=base[i],b=base[(i+1)%count];
        for(let j=1;j<a.length;j++){
          const [p,c,mat]=a[j];
          m.quad(a[j-1][0],b[j-1][0],b[j][0],p,c,mat);
        }
        if(!outer)m.tri(a.at(-1)[0],b.at(-1)[0],[world.center.x,level,world.center.z],grass,turf);
        const at=(d,y)=>frame(m,station(i,d,y),station(i+1,d,y));
        const water=at(1.31,0);
        const here=at(17.34,level);
        const road=frame(m,a[6][0],b[6][0]);
        if(i%2===0)world.circle(water,2.23);
        if(options.beside?.(world,at,water,here,outer,i,q))continue;
        if(skip?.(water,here,outer,i))continue;
        if(edge?.(world,at,outer,i,q))continue;
        if(q()<rocksAt)rocks(water,q,q(.63,1.63),4);
        if(!beach&&q()<.295)reeds(water,q,22,q(1.04,2.26));
        if(walk){
          if(i%9===1)light(road,4.27,.91);
          if(i%12===2)seat(road.at(0,0,.42));
          if(i%6===0){
            adult(road.at(0,0,1.7,-1.32),1.72,pick(q,coat),slate,1);
            if(i%4===0)adult(road.at(-.51,0,2.62,-1.45),1.57,pick(q,coat),slate,-1);
          }
        }
        if(plaza?.(world,here,outer,i,q))continue;
        if(q()<trees&&world.clearance(here.x,here.z)>4.16){
          const h=q(6.6,16.9);
          if(q()<evergreen)spruce(here,q,h*1.23,h*q(.16,.29),pick(q,pines));
          else if(q()<.31)birch(here,q,h);
          else elm(here,q,h,h*q(.25,.39),pick(q,leaves),i%4?1:0);
        }
        if(i%8===0){
          const f=at(5.43,.94);
          crown(f,q,0,0,0,1.34,.83,pick(q,leaves),6);
          sprays(f,0,0,0,1.37,.87,pick(q,leaves),15);
        }
      }
    }
    for(let i=0;i<179;i++){
      const q=terrain;
      const f=spot(world,i/179,world.waterWidth+q(36,88));
      if(skip?.(f,f,true,i))continue;
      if(q()<town&&world.available(f,11.44)){
        world.occupy(f,11.44,1);
        terrace(f.at(0,level-.26,0,q(-.09,.09)),q,q(11,19),Math.floor(q(1.9,4.73)),
          pick(q,colors),pick(q,tiles),i%2);
      }else if(world.available(f,2.18)){
        const tree=f.at(0,level-.39,0);
        if(q()<evergreen)spruce(tree,q,q(10,21),q(2.6,5.31),pick(q,pines),0);
        else elm(tree,q,q(9,18),q(2.8,5.12),pick(q,leaves),0);
      }
    }
  }

  Object.assign(k.shore,{lakeside,birch,spruce,reeds,blooms,rocks,spot,pines,colors,tiles});
})();
