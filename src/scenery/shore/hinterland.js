(() => {
  "use strict";
  const k=SeaRace.sceneryKit;
  const {M,mix,stream,tint,TAU}=k;
  const {atlas,crown,both}=k.shore;
  const {sin,cos,min,max}=Math;
  const leaves=50;

  // Sample the actual triangles of the island, including the leans, cracks
  // and skew of each cross-section. Small ledges and tree roots can then
  // break silhouette without projecting into the channel.
  function perch(m,rows,row,q,from=0,to=1){
    const ring=rows.at(row);
    const i=Math.floor(q(from,to)*ring.length);
    const [x,y,z]=ring[i%ring.length];
    return m.at(x,y,z,Math.atan2(x,z));
  }

  function clump(m,q,x,y,z,w,h,leaf,near){
    if(near)return crown(m,q,x,y,z,w,h,leaf,6);
    const root=m.at(x,y,z,q(0,TAU));
    const a=Array.from({length:6},(_,i)=>i*TAU/6+q(-.22,.22));
    const section=(b,r,shade)=>a.map(u=>{
      const size=r*w*q(.8,1.14);
      return [cos(u)*size+.22*b*w,(b+q(-.18,.18))*h,sin(u)*size,tint(leaf,q(.86,1.19)*shade)];
    });
    const low=section(-.48,.67,.67),rim=section(.16,1,1),top=section(.78,.61,1.08);
    root.skin([low,rim,top],leaves);
    root.cap(top,[.26*w,h,0,tint(leaf,1.21)],leaves);
    root.cap(low,[0,-.93*h,0,tint(leaf,.62)],leaves,true);
  }

  function coppice(m,q,h,r,leaf,near,shape=0){
    const bark=shape===2?0x62544a:0x554539,delta=h*.144;
    const trunk=[q(-.44,.44)*delta,h*q(.38,.54),q(-.6,.6)*delta];
    m.rod([0,-min(.8,h*.28),0],trunk,h*.055,h*.033,bark,M.wood,6);
    const count=near?5:3;
    const turn=q(0,TAU);
    for(let i=0;i<count;i++){
      const a=i*2.39996+turn,down=i*1.1/count;
      const dx=r*cos(a)*down,dz=r*sin(a)*down;
      const t=shape===2?.094:shape===1?.44:.327;
      const y=h*(.896-t*down+q(-.086,.034));
      const elbow=[dx*.37+trunk[0]*.63,y*.52+trunk[1]*.48,dz*.46+trunk[2]*.54];
      const tip=[dx,y,dz];
      if(near){
        m.rod(trunk,elbow,h*.028,h*.018,bark,M.wood,5);
        m.rod(elbow,tip,h*.018,h*.01,bark,M.wood,5);
      }else m.rod(trunk,tip,h*.024,h*.01,bark,M.wood,4);
      const c=tint(leaf,q(.83,1.19)*(1-.17*down));
      clump(m,q,dx,y,dz,r*q(.49,.74),min(h*.4,r*(shape===2?.34:.61)),c,near&&i<2);
    }
  }

  // Dark undersides, a ragged exposed scarp and a paler weathered lip.
  // Both ends taper into vertices shared with the rock.
  function shelf(m,q,ring,from,span,reach,drop,light,base){
    let prev;
    for(let j=0;j<=span;j++){
      const p=ring[(from+j)%ring.length],v=sin(j*Math.PI/span);
      const l=Math.hypot(p[0],p[2])||1;
      const push=reach*(.32+.68*v)*q(.67,1.26),width=push/l;
      const color=mix(light,p[3],q(.24,.57)),deep=mix(base,p[3],.38);
      const dx=p[0]*width,dz=p[2]*width;
      const line=[
        [p[0]-.32*dx,p[1]+drop*.073,p[2]-.32*dz,color],
        [p[0]+dx,p[1]+drop*q(.03,.16),p[2]+dz,tint(color,1.1)],
        [p[0]+dx*.81,p[1]-drop*q(.32,.68),p[2]+dz*.81,deep],
        [p[0]-dx*.76,p[1]-drop,p[2]-dz*.76,tint(deep,.68)]
      ];
      if(prev)for(let i=1;i<4;i++)m.quad(prev[i],prev[i-1],line[i-1],line[i],null,M.rock);
      else m.quad(line[0],line[1],line[2],line[3],null,M.rock);
      if(j===span)m.quad(line[3],line[2],line[1],line[0],null,M.rock);
      prev=line;
    }
  }

  function limestone(m,q,rows,r,h,lod,forest){
    const n=rows[0].length,high=h>18;
    const size=min(3,r*.114,h*.18);
    if(high){
      const start=Math.floor(q(0,n));
      for(let j=0;j<(lod?4:2);j++){
        shelf(m,q,rows[[7,11,5,13][j]],(start+j*7)%n,Math.floor(n*q(.16,.29)),
          size*q(.48,.84),size*q(.64,1.34),0xb9ae8e,0x293533);
      }
    }
    const trees=lod?4:r>24?3:2;
    for(let j=0;j<trees;j++){
      const a=perch(m,rows,[13,9,6,12][j],q);
      const c=mix(0x243b20,forest?0x8db939:0x6a9941,q(.05,.81));
      const s=size*q(.78,1.41);
      if(!j&&high&&lod)coppice(a,q,s*1.72,s,c,true,2);
      else clump(a,q,0,.37*s,0,s*1.23,s*.94,c,false);
      if(lod||high&&j===0)for(let i=0;i<5;i++){
        const x=s*(i-2)*.34,len=q(.6,1.82)*s,z=s*q(.44,.78),u=s*q(.04,.17);
        const mid=[x+u,.08*s-len*.48,z+.27*s];
        const shade=tint(c,q(.69,1.1));
        a.tri([x-u,.19*s,z],[x+u,.19*s,z],mid,shade,leaves);
        a.tri([mid[0]-u,mid[1]+.3,mid[2]],[mid[0]+u,mid[1]+.3,mid[2]],
          [x,-len,z+.21*s],tint(shade,.86),leaves);
      }
    }
  }

  // Several props grow from one trunk. The roots arch out, branch at the
  // knee and disappear into the shallows on both sides of the mud line.
  function tidal(m,q,rows,r,lod){
    const thick=lod&&r>10;
    const arm=min(3.2,r*.223),top=arm*q(2.42,3.8);
    const green=mix(0x2d5536,0x829e39,q(.01,.74));
    const a=perch(m,rows,4,q),bark=0x59402a;
    const w=thick?9:5;
    for(let i=0;i<w;i++){
      const branch=a.at(0,0,0,i*TAU/w+q(-.16,.16));
      const len=q(.72,1.14)*arm;
      const apex=[q(-.3,.3),q(.37,.84)*len,.52*len];
      const knee=[q(-.47,.53),len*.19,len*.88];
      const x=.29*len;
      branch.rod([0,q(.26,.39)*top,0],apex,len*.072,len*.049,bark,M.wood,5);
      branch.rod(apex,knee,len*.053,len*.036,0x614d39,M.wood,5);
      for(const sign of both){
        const root=[knee[0]+x*sign,-1.47,knee[2]+len*q(.03,.34)];
        branch.rod(knee,root,len*.042,len*.032,0x453526,M.wood,4);
      }
    }
    coppice(a,q,top,arm*1.14,green,thick,1);
    if(thick)for(let i=0;i<4;i++){
      const b=perch(m,rows,2,q,i*.22,i*.22+.28);
      for(let j=0;j<7;j++){
        const d=q(.26,.68),x=(j-3)*d*.56,y=q(.43,1.88);
        b.tri([x-.05,-.36,0],[x+.062,-.36,0],[x+d*.5,y,d],tint(green,q(.76,1.31)),leaves);
        b.tri([x,-.21,0],[x+d*.5,y,d],[x-.16,y*.68,.48*d],green,leaves);
      }
    }
  }

  function windPalm(m,q,h,detailed){
    const khaki=0x857451,lean=q(.18,.51)*h;
    const count=detailed?12:5;
    const trunk=Array.from({length:count+1},(_,i)=>{
      const t=i/count,f=.15*t+.85*t*t;
      return [t*h-.41,h*(.04-.029*t+.009*t*t),tint(khaki,.819+.164*(i%2)+.087*t),
        lean*f,.056*h*sin(t*Math.PI)];
    });
    m.turn(trunk,6,M.wood,false);
    const hub=m.at(lean,h-.43,0);
    const n=detailed?11:8;
    for(let i=0;i<n;i++){
      const frond=hub.at(0,0,0,i*2.39996);
      const len=h*q(.26,.412),width=len*q(.092,.173);
      const peak=len*(i<3?.487:.242),sink=len*q(.35,1.044);
      const shade=mix(0x2b6126,0xb5c443,i<3?q(.52,.98):q(.01,.62));
      const node=(t,x)=>[width*x*sin(t*Math.PI)**.62+len*.061*t*t,
        peak*t*(2-t)-sink*t*t-.22*Math.abs(x)*width,len*t];
      const steps=detailed?5:3;
      for(let j=0;j<steps;j++){
        const v=j/steps,t=(j+1)/steps;
        const root=node(v,0),tip=node(t,0);
        const mid=(t+v)*.5;
        for(const sign of both){
          const edge=node(mid,sign),end=node(min(.977,t+.038),sign*.7);
          const light=tint(shade,q(.79,1.16));
          if(sign<0){
            frond.tri(root,edge,tip,light,leaves);
            if(detailed)frond.tri(edge,end,tip,tint(light,.83),leaves);
          }else{
            frond.tri(root,tip,edge,light,leaves);
            if(detailed)frond.tri(edge,tip,end,tint(light,.83),leaves);
          }
        }
      }
    }
  }

  function lagoon(m,q,rows,r,lod){
    const thick=lod===2&&r>12;
    const shade=mix(0x377127,0x9ca336,q(.08,.81));
    // Group palms in windbreaks, leaving some uninterrupted beach.
    if(r>9&&q()<.68){
      const size=min(12,r*q(.52,.89)),v=q(0,TAU);
      const group=perch(m,rows,6,q);
      for(let i=0;i<(thick||!lod&&r>23?3:1);i++){
        const a=group.at(i*1.07,-i*.18,0,v+i*2.2);
        windPalm(a,q,size*q(.68,1.08),thick&&i===0);
      }
    }
    const size=min(2.84,r*.19);
    for(let i=0;i<(lod?6:3);i++){
      const a=perch(m,rows,i%2?7:5,q);
      clump(a,q,0,.24*size,0,size*q(.64,1.28),size*q(.58,.93),tint(shade,q(.78,1.17)),lod&&i===1);
    }
  }

  function coast(m,q,rows,r,lod){
    const row=rows.at(-2),n=row.length;
    const from=Math.floor(n*q(0,.91));
    // A low line of walls and dark cypresses stepping down the bluff.
    const c=mix(0x233d30,0x798735,q(.12,.53)),w=min(2,r*.103);
    const cypress=q()>.36;
    for(let i=0;i<min(6,n*.39);i++){
      const a=row[(from+i)%n],b=row[(from+i+1)%n];
      const [x,y,z]=a;
      const reach=w*q(.46,1.08),h=reach*q(4.29,6.17);
      if(cypress||i%2===0){
        const tree=m.at(x,y,z);
        const ell=h*q(-.038,.036);
        tree.rod([0,-.52,0],[0,h*.36,0],reach*.163,reach*.083,0x64513d,M.wood,5);
        tree.turn([[h*.123,reach*.37,tint(c,.73)],[h*.29,reach,c],[h*.57,reach*.88,c,ell],
          [h*.881,reach*.34,tint(c,1.13),1.7*ell],[h,reach*.046,tint(c,1.37),2.3*ell]],6,leaves);
      }else if(i===1)coppice(m.at(x,y,z),q,h,reach*1.96,0x63833c,!!lod,2);
      const low=p=>[p[0],p[1]-.72,p[2]],edge=p=>[p[0],p[1]+.62,p[2]];
      m.quad(low(a),edge(a),edge(b),low(b),0xbaaa8b,k.shore.rubble);
      m.rod(edge(a),edge(b),.174,.174,0xded1ae,k.shore.ashlar,4);
    }
  }

  function rosette(m,q,r){
    const c=mix(0x57834a,0xabad53,q());
    for(let i=0;i<12;i++){
      const n=m.at(0,0,0,i*2.39996);
      const t=i/12,v=r*q(.67,1.12),bend=q(-.21,.21)*r;
      const tip=[bend,v*(1.16-.74*t),v*(.18+t)],base=[0,-.18*r,0];
      const rib=[.29*bend,tip[1]*.54,tip[2]*.49];
      for(const s of both){
        const edge=[rib[0]+s*v*.12,rib[1]*.89,rib[2]+.16*v];
        const shade=tint(c,q(.73,1.14)-.16*t);
        n.tri(base,edge,rib,shade,leaves);
        n.tri(rib,edge,tip,tint(shade,1.21),leaves);
      }
    }
  }

  function arches(m,q,rows,r,h,lod){
    const n=rows[0].length;
    const w=min(4,h*.12,r*.122);
    const start=Math.floor(q(0,n));
    for(let j=0;j<(lod?6:3);j++){
      const ring=rows[[5,11,16,19,7,21][j]];
      const pos=(start+Math.floor(j*n*.376))%n,span=Math.floor(q(.29,.626)*n);
      shelf(m,q,ring,pos,span,w*q(.51,1.46),w*q(.38,1.13),0xf7c084,0x782b1f);
      // Hoodoos with ironstone cap rocks are left on the broader benches.
      if(j===0&&h>12||j===2&&lod){
        const [x,y,z]=ring[pos],s=q(.68,1.09)*w;
        const b=m.at(x,y,z,Math.atan2(x,z)),height=s*q(1.54,3.83);
        b.turn([[-s*1.35,s*.98,0x7f3926],[s*.31,s*1.09,0xca7549],
          [s*.68,s*.712,0xffb76f],[height*.73,s*.53,0xab472d,.12*s],
          [height*.87,s*.44,0x822e26,.18*s],[height*.88,s*.84,0x8e482c,.24*s],
          [height,s*.73,0xe29d63,.17*s]],7,M.rock,false);
      }
    }
    if(lod){
      const spot=perch(m,rows,4,q,.13,.42);
      rosette(spot,q,w*.56);
      rosette(spot.at(1.16,-.17,.23),q,w*.34);
      if(q()>.38)coppice(perch(m,rows,15,q),q,w*1.73,w*1.3,0x82853a,false,2);
    }
  }

  function windrows(m,q,point,r,h,lod){
    // Use the crest vertices of the generated dune. A chain of swept
    // wedges casts a fine, broken shadow down the steeper face.
    const count=lod?27:14;
    const from=Math.floor(q(.09,.32)*count),end=Math.ceil(q(.69,.94)*count);
    const reach=min(1.43,r*.046,h*.26);
    let last;
    for(let i=from;i<=end;i++){
      const [x,y,z,c]=point(i*2/count-1,0);
      const d=q(.61,.97)*reach;
      const line=[[x-d,y-d*.43,z,tint(c,.86)],[x+d*.23,y+d*.37,z,tint(c,1.14)],
        [x+d*.81,y+d*.051,z,c],[x+d*.97,y-d*.99,z,tint(c,.71)]];
      if(last)for(let j=1;j<4;j++)m.quad(last[j-1],line[j-1],line[j],last[j],null,M.sand);
      else m.quad(line[3],line[2],line[1],line[0],null,M.sand);
      if(i===end)m.quad(...line,null,M.sand);
      last=line;
    }
    if(h<2.8||r<9)return;
    const v=q(-.61,.62),t=q(-.77,-.32);
    if(lod&&q()<.39){
      const [x,y,z]=point(v,t);
      coppice(m.at(x,y-.15,z),q,min(r*.42,5.6),min(r*.27,4.7),0x6a873e,true,2);
    }else if(!lod&&q()<.4){
      const [x,y,z]=point(v,t);
      windPalm(m.at(x,y-.22,z,q(0,TAU)),q,min(12,r*.37),false);
    }
    for(let j=0;j<(lod?5:2);j++){
      const [x,y,z]=point(v+q(-.15,.15),t+q(-.13,.14));
      if(y>.08)rosette(m.at(x,y-.12,z),q,q(.51,1.37));
    }
  }

  const regional=new Set(["karst","coral","harbor","mangrove","canyon","dunes"]);
  const areas=new Map();
  function ecology(ids,formations){
    for(const id of ids){
      if(areas.has(id)||regional.has(id))throw Error("Duplicate coastal ecology "+id);
      areas.set(id,formations);
    }
  }

  function dress(world){
    const {id,plan}=world.track;
    const area=areas.get(id);
    if(!area&&!regional.has(id))return;
    const seed=world.seed;
    let budget=plan?20700:22400;
    // Near and distant banks use a different geometry density. New growth
    // shares the static batch and never consumes the course generator's RNG.
    world.base.batch.outcrop=(m,type,r,h,lod,rows,crest,point)=>{
      if(budget<=0||r<4||h<.38)return;
      const start=m.batch.length;
      const q=stream(seed^Math.imul(Math.round(m.x*20),7613)^Math.imul(Math.round(m.z*20),479813));
      if(!lod&&r>44&&q()<.58)return;
      const draw=area?.[type];
      if(draw)draw({m,q,rows,r,h,lod,crest,point,id,type,perch,shelf,clump,coppice,rosette});
      else switch(type){
        case "karst":limestone(m,q,rows,r,h,lod,id==="karst");break;
        case "coral":lagoon(m,q,rows,r,lod);break;
        case "mangrove":tidal(m,q,rows,r,lod);break;
        case "coast":coast(m,q,rows,r,lod);break;
        case "canyon":arches(m,q,rows,r,h,lod);break;
        case "dunes":windrows(m,q,point,r,h,lod);break;
        case "pine":
          if(id==="mangrove"){
            for(let i=0;i<4;i++){
              const s=min(4,r*q(.18,.28));
              const c=mix(0x244935,0x849e35,q(.03,.76));
              const a=perch(m,rows,[4,6,7,8][i],q,i*.25,(i+1)*.25);
              if(i===2)coppice(a,q,s*1.72,s*1.21,c,false);
              else clump(a,q,0,.43*s,0,1.66*s,1.19*s,c,false);
            }
          }
          break;
      }
      budget-=(m.batch.length-start)/3;
    };
  }
  Object.assign(atlas,{dress,ecology,coppice,clump});
})();
