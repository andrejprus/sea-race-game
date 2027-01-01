(() => {
  "use strict";
  const {shore,M,mix,tint,TAU}=SeaRace.sceneryKit;
  const {sin,cos,min,max}=Math;
  const {atlas}=shore;
  const needles=50;

  // New growth is narrower at the tip. Split the tips against the sky so
  // a thicket still reads as individual trees at the resolution of a phone.
  function spruce(m,q,h,frost,detail){
    const green=mix(0x163d36,0x699043,q(.06,.68));
    const shade=frost?mix(green,0x93afab,.21):green;
    const w=h*q(.139,.246),lean=q(-.112,.106)*h;
    const tiers=detail?6:3,sides=detail?9:5;
    m.rod([0,-.8,0],[lean*.6,h*.81,0],h*.024,h*.008,0x67452d,M.wood,5);
    for(let i=0;i<tiers;i++){
      const v=i/tiers,t=v*.72+.121,y=t*h,a=q(0,TAU),r=w*(1-.76*v);
      const points=Array.from({length:sides},(_,j)=>{
        const u=a+TAU*j/sides,k=r*q(.68,1.14);
        return [(cos(u)*k)+lean*t,y+q(-.069,.041)*h,sin(u)*k,tint(shade,q(.45,.94))];
      });
      const cap=tint(shade,1.19+.23*v),fall=frost&&i>1;
      const apex=[lean*(t+.197),min(y+h*(.081+1.24/tiers),h),0,fall?0xe9fafa:cap];
      m.cap(points,apex,needles);
      m.cap(points,[lean*t,y+.007,0,tint(shade,.61)],needles,true);
      if(detail)for(let j=0;j<sides;j+=2){
        const [x,b,z]=points[j],p=[x*1.135,b-.031*h,z*1.135];
        const lid=[x*.59+.41*apex[0],.73*b+.27*apex[1],z*.59];
        const s=q(.13,.25)*r,dx=s*sin(a+TAU*j/sides),dz=-s*cos(a+TAU*j/sides);
        const mid=[x*.91+.09*apex[0],b+.031*h,z*.91];
        for(const sign of [-1,1]){
          const out=[mid[0]+dx*sign,mid[1]-.024*h,mid[2]+dz*sign];
          m.tri(lid,mid,out,fall?0xe2f3f5:cap,needles);
          m.tri(out,mid,p,fall?0xb7d2d7:shade,needles);
        }
      }
    }
  }

  function boreal({m,q,r,h,lod,rows,perch,shelf,clump}){
    const mature=min(15,r*.64);
    if(lod){
      const rock=rows[3];
      const width=min(1.38,h*.116,r*.051),n=rock.length;
      shelf(m,q,rock,Math.floor(q(0,n)),Math.floor(q(.28,.65)*n),width,width*.74,0xafa599,0x444349);
      const a=perch(m,rows,4,q),birch=0xcabdb5,green=mix(0x57822f,0xc0ad4a,q());
      const size=mature*.79;
      for(let j=0;j<3;j++){
        const s=size*q(.72,1.1),f=a.at((j-1)*1.21,-.37,.11,q(0,TAU));
        f.rod([0,-.43,0],[s*.12,s,0],s*.016,s*.009,birch,M.wood,6);
        for(let l=0;l<3;l++){
          const x=s*[.23,-.063,.11][l],y=s*(.619+.173*l),z=.11*s*cos(l*2);
          f.rod([s*.12*(.33+l*.141),s*(.33+l*.141),0],[x,y,z],
            s*.011,s*.005,birch,M.wood,5);
          clump(f,q,x,y,z,s*(.184-.009*l),s*.21,tint(green,q(.76,1.19)),false);
        }
      }
    }
    const trees=lod?4:r>24?13:5;
    for(let i=0;i<trees;i++){
      const a=perch(m,rows,i%4+5,q,i/trees,(i+1)/trees);
      spruce(a,q,mature*q(.61,1.09),false,lod&&i===0);
    }
  }

  // The face above a fjord is cut by inclined joints. A snow apron fans
  // out as it descends. Wet rills follow narrow seams below the snow line.
  function granite({m,q,rows,r,h,lod,id,perch,shelf}){
    const n=rows[0].length;
    const high=h>24;
    if(high){
      const a=Math.floor(q(0,n)),k=lod?3:2;
      for(let seed=0;seed<k;seed++){
        let last;
        const col=(a+Math.floor(n*seed/k))%n,sign=seed%2?-1:1;
        const foot=Math.floor(q(3,8));
        for(let i=11;i>=foot;i--){
          const p=rows[i][col],b=rows[i][(col+sign+n)%n];
          const winter=i>8;
          const extent=q(.38,.93)*(winter?1:.14);
          const light=winter?0xebf8fb:0x758586,shade=winter?0xaac0c7:0x393e47;
          const at=(f,e,c)=>[(p[0]+(b[0]-p[0])*f)*e,p[1]+(b[1]-p[1])*f+.035,
            (p[2]+(b[2]-p[2])*f)*e,c];
          const line=[at(.02,.974,shade),at(.16*extent,1.067,light),
            at(.578*extent,1.01,light),at(extent,.973,shade)];
          if(last)for(let j=1;j<4;j++){
            const mat=winter?M.snow:M.rock;
            if(sign>0)m.quad(line[j-1],last[j-1],last[j],line[j],null,mat);
            else m.quad(line[j],last[j],last[j-1],line[j-1],null,mat);
          }
          last=line;
        }
      }
      shelf(m,q,rows[6],a,Math.floor(n*.33),min(r*.067,2.1),min(h*.064,2.8),0xaca694,0x343d46);
    }
    if(id==="aurora")return;
    if(id==="whaling"&&!lod&&r>40)return;
    const count=lod?6:r>24?7:4;
    for(let i=0;i<count;i++){
      const pos=perch(m,rows,i%3===0?3:5,q,i/count,(i+1)/count);
      spruce(pos,q,min(9.8,r*.52)*q(.31,1.21),r>18,lod&&i===0);
    }
  }

  function pressure({m,q,rows,r,h,lod,type,id,perch}){
    const sheet=type==="floe",cold=id==="aurora";
    const foot=sheet?4:5;
    const ridges=sheet&&lod?3:2;
    const dark=cold?0x225288:0x117491;
    for(let i=0;i<ridges;i++){
      const a=perch(m,rows,foot,q,i/ridges,(i+1)/ridges);
      const n=lod?7:4,win=min(2.94,r*.12),size=min(r*.28,sheet?4.1:h*.44);
      const kink=q(-.73,.65),angle=q(-.26,.26);
      const wall=a.at(0,0,0,angle);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n,u=(f-.5)*win*2.08;
        const w=win/n*q(.87,1.68),k=.53*kink+q(-.16,.19);
        const t=size*(.35+.81*sin(f*Math.PI))*q(.33,1);
        const b=wall.at(u,-.28*size,q(-.3,.26)*win);
        const blue=mix(cold?0x7197e3:0x35b9de,0xd8f7ff,q(.02,.84));
        const first=sheet?-h-1:-max(size,h*.66);
        b.turn([[first,w*1.24,dark,0,0,2.1],[-.37*t,w*1.39,dark,0,0,2.33],
          [.26*t,w*1.15,blue,t*k*.19,0,1.93],[t,w*.7,0xdff9ff,t*k,q(-.2,.2),1.26],
          [t+q(.028,.23)*size,w*.18,0xfcffff,t*k+w*.21,0,.26]],4,M.ice,false);
      }
    }
    if(!sheet&&lod&&h>8){
      const edge=rows[5],n=edge.length,d=Math.floor(q(0,n));
      for(let i=0;i<4;i++){
        const p=edge[(i+d)%n],b=edge[(i+d+1)%n];
        for(let j=1;j<=6;j++){
          const f=j/7;
          const root=p.slice(0,3).map((u,v)=>u+(b[v]-u)*f);
          const len=min(h*.36,r*.29)*q(.31,1.2);
          const s=.72+.33*sin(j*3.1),reach=.109*len*s;
          const lower=[root[0]*1.087,root[1]-len,root[2]*1.087];
          m.rod(root,lower,reach,.015,0xb6f8ff,M.ice,5);
        }
      }
    }
  }

  function tundra({m,q,r,h,lod,rows,perch,shelf}){
    const w=min(2.77,h*.3,r*.114);
    if(w<.18)return;
    for(let j=0;j<(lod?4:2);j++){
      const row=rows[3+j%2];
      shelf(m,q,row,Math.floor(q(0,row.length)),Math.floor(q(.21,.56)*row.length),
        w*.73,w*.64,0x899097,0x292c3b);
      const b=perch(m,rows,4,q),rock=mix(0x555867,0x8e8284,q());
      for(let i=0;i<(lod?6:3);i++){
        const x=(i-2)*w*.73,t=w*q(.43,1.29),height=t*q(.51,1.43);
        b.at(x,-.33,0,q(-.41,.4)).turn([
          [-h-2,t,0x2d3946,0,0,.75],[.69*height,t*.91,rock,.22*t,0,.63],
          [height,t*.94,0xafbcc8,.25*t,0,.63],[height+.083*t,t*.69,0xf6ffff,.26*t,0,.49]
        ],5,M.rock,false);
      }
    }
  }

  function igneous({m,q,r,h,lod,rows,perch,shelf}){
    const n=rows[0].length;
    const a=perch(m,rows,7,q,.056,.416),w=min(2.19,r*.087);
    const extent=min(12,h*.52),grain=mix(0x342833,0x6c5a60,q());
    const damaged=lod===2||q()<.29;
    const cols=lod?7:4;
    for(let j=0;j<cols;j++){
      const x=(j-cols*.5)*w*1.56;
      const t=extent*q(.53,1.27),c=tint(grain,q(.79,1.14));
      const b=a.at(x,-.22*h,q(.01,.89)*w);
      const dx=q(-.46,.46)*w;
      b.turn([[-h-.72,w,0x241d2c],[-w,w*1.052,c],[.43*t,w*.98,c,dx*.42],
        [.74*t,w*.95,tint(c,.73),dx*.72],[.786*t,w*.98,tint(c,1.22),dx*.78],
        [t,w*.94,c,dx],[t+w*.09,w*.86,0x918075,dx]],6,M.rock,false);
      if(damaged&&j%3===0){
        const o=b.at(dx,t,0);
        o.turn([[-.24*w,w*.71,0xe1420d],[w*.069,w*.68,0xff8623],
          [w*.161,w*.467,0xffaa25]],6,M.lava);
      }
    }
    shelf(m,q,rows[4],Math.floor(q(0,n)),Math.floor(n*.49),w,w*1.14,0x816365,0x211c28);
  }

  atlas.spruce=spruce;
  atlas.ecology(["pine","fjord","ice","whaling","volcano","aurora","cedar","gust",
    "beacons","glacier","bear","breaker","polaris"],{
    pine:boreal, fjord:granite, ice:pressure, floe:pressure,
    tundra, basalt:igneous
  });
})();
