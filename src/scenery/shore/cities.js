(() => {
  "use strict";
  const {shore,TAU,M,tint,mix,palm}=SeaRace.sceneryKit;
  const {ashlar,brick,tile,stucco,turf,atlas,face,ledge,hip,arch,both,adult}=shore;
  const {apron,gable,parasol,lantern,barrio,dock,skyline,spit}=atlas.waterfront;
  const {min,max,sin,cos,abs,PI}=Math;
  const ink=0x172b3a,iron=0x374957,steel=0x70858f,slate=0x405063;
  const copper=0x36726b,oxide=0xbf503a,fog=0xaeafb5,oak=0x76513d;
  const stone=0xdec7a9,ivory=0xffeed4,limestone=0xffe6bc,blue=0x336991;
  const sun=0xffb028,light=0xffdc98,rose=0xff4289,aqua=0x57f9eb;
  const pick=(q,items)=>items[Math.floor(q(0,items.length))];
  const rod=(m,a,b,r,c,mat=M.metal)=>m.rod(a,b,r,r,c,mat,5);

  // The face of each arch sits in front of a continuous vaulted intrados.
  // Leave the central span completely open down to the moving water.
  function vault(m,w,d,h,lift,c,keystone,near){
    const n=near?14:8;
    const floor=lift-h*.76;
    const p=(j,z,t=0)=>[cos(PI*j/n)*(w+t),floor+sin(PI*j/n)*(h*.76+t),z];
    const y=lift+h*.248;
    for(let i=0;i<n;i++){
      const a=p(i,d),b=p(i+1,d),u=p(i,-d),v=p(i+1,-d);
      m.quad(a,b,v,u,tint(c,.358),ashlar);
      for(const s of both){
        const z=s*d;
        const x=p(i,z),l=p(i+1,z);
        const t=[x[0],y,z],k=[l[0],y,z];
        const shade=s>0?c:tint(c,.837);
        m.quad(x,l,k,t,shade,brick);
        if(near||s>0){
          const offset=.043*s,delta=h*(abs(i+.5-n*.5)<1?.18:.105);
          m.quad(p(i,z+offset),p(i+1,z+offset),p(i+1,z+offset,delta),
            p(i,z+offset,delta),tint(keystone,i%2?.943:1.04),ashlar);
        }
      }
    }
    for(const s of both){
      m.box(s*1.243*w,(y-3.31)*.5,0,.49*w,y+3.31,2*d,c,brick);
      if(near){
        m.box(s*1.222*w,.02,0,.433*w,.368,d*2.347,tint(c,.59),ashlar);
        m.box(s*1.073*w,floor*.46,d,.147*w,floor*1.08,.294,keystone,ashlar);
      }
    }
    m.box(0,y+.142,0,w*3.012,.351,d*2.182,keystone,ashlar);
    return y+.307;
  }

  function spire(m,q,w,h,near){
    const c=pick(q,[stone,0xa66855,0xd4a785]);
    const parapet=.718*h;
    m.box(0,parapet*.5,0,w,parapet,w,c,brick);
    for(const f of [.475,.569,.694])m.box(0,f*h,0,w*1.133,.425,w*1.133,ivory,ashlar);
    for(let j=0;j<4;j++){
      const a=m.at(0,0,0,PI*j*.5);
      const z=w*.5;
      for(const s of both){
        face(a,w*.203*s,.373*h,z+.03,.173*w,h*.168,iron,M.glass);
        face(a,w*.203*s,.373*h,z+.074,.035*w,h*.164,stone,ashlar);
      }
      if(near&&j!==2){
        const y=.632*h;
        a.rod([0,y,z],[0,y,z+.124],w*.26,w*.27,slate,M.metal,12,true);
        a.rod([0,y,z+.122],[0,y,z+.143],w*.21,w*.21,light,M.light,12,true);
        rod(a,[0,y,z+.167],[w*.105,y+w*.099,z+.167],.046,ink);
        rod(a,[0,y,z+.167],[-w*.126,y+w*.084,z+.167],.057,ink);
      }else face(a,0,h*.633,z+.026,w*.384,h*.088,ink);
    }
    const a=m.at(0,parapet,0,PI*.25);
    a.turn([[0,w*.876,copper],[h*.134,w*.368,copper],[h*.158,w*.414,0x68a486],
      [h*.198,w*.41,copper],[h*.199,w*.485,iron],
      [h*.23,w*.251,copper],[h*.282,.064,0xf2b65f]],4,tile,false,true);
    rod(a,[0,h*.273,0],[0,h*.327,0],.075,sun);
  }

  function merchant(m,q,w,d,h,near){
    const c=pick(q,[0x9d503d,0xaf553e,0xedd1ae,0xac6449,0xc17b4b,0x88473c]);
    const roof=pick(q,[copper,0x324968,slate,0x64493f]);
    const courses=max(2,min(6,Math.round(h/3.456)));
    const dy=h/courses,cols=w>5.33?4:3;
    m.box(0,h*.496,0,w*2,h*.992,d*2,c,brick);
    m.box(0,h,0,w*2.061,.342,d*2.048,stone,ashlar);
    hip(m,0,h+.144,0,w*2.091,d*2.14,.76*w,.473*w,roof);
    m.box(w*.594,h+.641*w,-d*.301,.753,1.174*w,.9,tint(c,.829),brick);
    m.box(w*.594,h+1.197*w,-d*.301,.875,.229,1.018,stone,ashlar);
    for(let j=0;j<4;j++){
      const a=m.at(0,0,0,j*PI*.5);
      const z=j%2?w:d,span=j%2?d:w;
      const front=near&&j===0;
      const n=j%2?2:cols;
      for(let f=0;f<courses;f++){
        const y=(f+.514)*dy;
        const wd=1.647*span/n;
        if(!f&&front){
          const ht=min(dy*.825,3.8);
          for(const s of both){
            arch(a,s*.468*w,.127,z+.02,min(.701*w,ht*.91),ht,stone,iron,.142,.124,5);
            face(a,s*.468*w,.354*ht,z+.136,.087,.576*ht,stone);
          }
          continue;
        }
        for(let l=0;l<n;l++){
          const x=(l-(n-1)*.5)*wd;
          const wax=q()<.169;
          face(a,x,y,z+.028,wd*.643,.635*dy,stone);
          face(a,x,y,z+.051,wd*.52,.567*dy,wax?0xf9bf6f:ink,wax?M.light:M.glass);
          if(front){
            face(a,x,y+.103*dy,z+.074,wd*.59,.116,stone);
            if(f%2===1)face(a,x,y,z+.089,.086,.599*dy,stone);
          }
        }
        if(front||f===0)face(a,0,(f+1)*dy-.144,z+.026,span*1.985,.181,ivory);
      }
    }
    if(near){
      const b=m.at(0,h+.079,d*.847);
      b.box(0,.271*w,0,w*.631,.542*w,w*.764,ivory,stucco);
      gable(b,.418*w,.46*w,.533*w,.264*w,roof,stone,tile);
      face(b,0,.273*w,w*.389,.367*w,.386*w,ink,M.glass);
    }
  }

  function street(m,q,r,i){
    const c=pick(q,[0x9b192a,0x236552,0xa55d1f]);
    const seat=(a,rise,w)=>{
      for(let j=0;j<3;j++){
        a.box(0,rise,j*.18-.18,w,.079,.164,oak,M.wood);
        a.box(0,rise+.243+j*.138,-.239,w,.11,.061,oak,M.wood);
      }
      for(const s of both){
        a.box(s*w*.358,.243,0,.099,rise,.427,iron,M.metal);
        a.box(s*w*.358,rise+.16,-.237,.066,.755,.117,iron,M.metal);
      }
    };
    for(const s of both){
      const p=m.at(s*r*.448,0,.306*r);
      p.box(0,.307,0,r*.222,.611,2.184,0xac7751,brick);
      p.box(0,.623,0,r*.227,.144,2.347,stone,ashlar);
      p.box(0,.701,0,r*.207,.063,2.114,0x5c402c,turf);
      for(let j=-1;j<=1;j++){
        atlas.clump(p,q,j*.063*r,.771,.809,.568,.316,0x507039,false);
        for(let l=0;l<3;l++){
          const f=pick(q,[0xffd26b,ivory,0xdc4941]);
          p.box(j*.063*r+q(-.22,.22),q(.951,1.134),q(.922,1.112),.215,.201,.217,f,M.fabric);
        }
      }
      seat(m.at(s*r*.337,0,.452*r),.479,min(r*.167,2.43));
    }
    const a=m.at(0,0,r*.269);
    if(i%2===0){
      const w=min(4.876,r*.242);
      a.box(0,.484,0,w,.922,1.589,0x865331,M.wood);
      a.box(0,.971,0,w+.247,.148,1.767,stone,M.wood);
      for(const s of both)a.box(s*w*.449,1.912,-.591,.123,2.193,.136,oak,M.wood);
      for(let j=0;j<7;j++){
        const w1=w*1.164/7,x=(j-3)*w1;
        const tone=j%2?ivory:c;
        a.quad([x-w1*.5,2.627,1.143],[x+w1*.5,2.627,1.143],
          [x+w1*.5,3.126,-1.086],[x-w1*.5,3.126,-1.086],tone,M.fabric);
        face(a,x,2.498,1.143,w1,.26,tone,M.fabric);
        a.box(x*.801,1.129,.119,w*.111,.241,.857,j%3?0xffb127:0xb33914,M.matte);
      }
    }else{
      parasol(a,q,3.161,c);
      a.turn([[.082,.182,iron],[.889,.103,oak],[.906,.844,stone],[.981,.85,stone]],8,M.wood);
      for(const s of both)seat(a.at(s*1.188,0,0,-s*PI*.5),.484,.794);
    }
    for(const s of both){
      const a=m.at(s*r*.127,0,.371*r,q(-.61,.58)+PI*.58*s);
      adult(a,q(1.603,1.878),s<0?c:0x3696b3,slate,s);
    }
  }

  function canal(m,q,r,h,i,near){
    const crossing=i%4===0&&r>17;
    if(crossing){
      const d=min(.169*r,5.61),y=vault(m,.434*r,d,min(.257*r,7.92),min(.238*r,8.35),0x93523f,stone,near);
      for(const s of both){
        const a=m.at(s*r*.524,y,0);
        const b=m.at(0,y,s*d);
        const tall=i%8===0&&h>15;
        if(tall)spire(a,q,min(r*.186,6.311),min(34,h)*.811,near);
        else lantern(a.at(0,0,.592*d),4.371,light);
        b.box(0,.813,0,r*.926,.154,.194,iron,M.metal);
        for(let l=-6;l<=6;l++)b.box(r*.073*l,.384,0,.118,.886,.13,iron,M.metal);
        if(near&&!tall){
          for(let l=0;l<4;l++){
            a.box(s*(.087*l)*r,-y*.5-l*.42,0,.1*r,y-.26*l,1.517*d,stone,ashlar);
          }
        }
      }
      return;
    }
    const a=apron(m,r,near),n=near?r<24?2:3:4;
    const step=1.231*r/n;
    for(let l=0;l<n;l++){
      const x=step*(l-(n-1)*.5);
      const p=a.at(x,0,-r*q(.109,.201));
      const y=min(22.674,h)*q(.48,.945);
      const w=min(8.7,step*.484);
      if((i+l)%7===2&&h>17)spire(p,q,w*1.408,min(h,r*1.659),near);
      else merchant(p,q,w,min(r*.239,7.01),max(6.754,y),near);
    }
    if(!near&&h>26){
      spire(a.at(.066*r,0,-.415*r),q,min(r*.158,9.82),h,false);
    }else if(near){
      if(r>14.1)street(a,q,r,i);
      for(const s of both){
        const x=.448*r*s;
        atlas.coppice(a.at(x,r>14.1?.624:0,.306*r),q,q(6.544,9.46),min(3.21,.167*r),
          pick(q,[0xcd4f23,0xe38e0d,0x943124,0x779336]),false,1);
        lantern(a.at(s*.206*r,0,.436*r),4.162,light);
      }
    }
  }

  // A transfer shed with clerestories facing the same way, rather than a
  // row of closed gables. Belts reach out to the chutes above the water.
  function transfer(m,q,r,h,i,near){
    const deck=apron(m,r,near),w=.509*r,d=.241*r;
    const c=pick(q,[0xbfc4b4,0x966453,0x829193,0x76504c]);
    const shed=deck.at(-.056*r,0,-r*.131);
    const y=max(4.527,min(h*.427,r*.574,15));
    const n=r<24?3:5;
    const pitch=w*2/n;
    shed.box(0,y*.5,0,w*2,y,2*d,c,brick);
    for(let j=0;j<n;j++){
      const x=-w+pitch*(j+.5);
      const b=shed.at(x,0,0);
      const v=.356*pitch;
      const back=[-pitch*.5,y,-d],front=[-pitch*.5,y,d];
      const high=[.299*pitch,y+v,d],rear=[.299*pitch,y+v,-d];
      const last=[pitch*.5,y,d],end=[pitch*.5,y,-d];
      b.quad(front,high,rear,back,steel,M.metal);
      b.quad(high,last,end,rear,j%2?light:blue,j%2?M.light:M.glass);
      b.tri(front,last,high,stone,M.metal);
      b.tri(back,rear,end,c,M.metal);
      b.box(.299*pitch,y+v,0,.224,.183,2.053*d,iron,M.metal);
      for(const s of both){
        const p=b.at(0,0,s*d,s===-1?PI:0);
        face(p,0,.797*y,.034,.891*pitch,.226*y,iron);
        const count=near?5:3;
        for(let l=0;l<count;l++){
          const lit=q()>.69;
          face(p,(l-(count-1)*.5)*.848*pitch/count,.797*y,.053,.772*pitch/count,.189*y,
            lit?0xf9cb79:blue,lit?M.light:M.glass);
        }
        if(!near)continue;
        ledge(p,.446*pitch,.34*y,0,.293,.693*y,.13,steel,M.metal);
        const a=p.at(0,0,.047);
        face(a,0,y*.279,0,pitch*.68,.558*y,ink);
        for(let j=0;j<7;j++){
          face(a,0,(j+1)*.066*y,.04,pitch*.61,.057*y,j<5?steel:sun,M.metal);
        }
        ledge(a,0,.612*y,.07,.757*pitch,.201,1.235,iron,M.metal);
      }
    }
    const tip=h*q(.774,1.003);
    const mast=deck.at(.547*r,0,-.188*r);
    const radius=.07*r;
    mast.turn([[0,radius,iron],[.082*tip,radius*1.116,iron],[.087*tip,radius,c],
      [.394*tip,radius*.812,c],[.67*tip,radius*.669,oxide],[.734*tip,radius*.644,ivory],
      [.788*tip,radius*.605,oxide],[.849*tip,radius*.571,ivory],[.986*tip,radius*.482,oxide],
      [tip,radius*.522,slate],[tip+.192,radius*.381,ink],[tip,radius*.294,ink]],
      9,M.metal,false,false);
    if(!near)return;
    const z=.382*r;
    const run=deck.at(0,0,z);
    for(const s of both){
      const p=run.at(s*r*.342,0,0);
      for(const t of both){
        p.box(t*.796,.32*y,0,.218,.647*y,1.154,oxide,M.metal);
        rod(p,[-t*.796,.18*y,.545],[t*.796,.56*y,.545],.082,iron);
      }
      p.box(0,y*.631,0,2.149,.344,1.839,sun,M.paint);
      p.turn([[.101*y,.324,slate],[.236*y,.356,slate],[.391*y,.915,c],
        [.563*y,.926,c]],7,M.metal);
    }
    const half=.471*r;
    run.box(0,.676*y,0,half*2,.358,1.471,slate,M.metal);
    const nBays=max(5,Math.round(half));
    for(let j=0;j<nBays;j++){
      const x=(j/nBays-.5)*half*2,dx=2*half/nBays;
      for(const s of both)rod(run,[x,.676*y+(j%2),s*.695],
        [x+dx,.676*y+1-(j%2),s*.695],.074,sun);
    }
    for(const s of both)run.box(0,.676*y+1,s*.693,half*2,.108,.13,oxide,M.metal);
  }

  function terminal(m,q,r,h,i,near){
    if(i%3===0)return transfer(m,q,r,max(11,h),i,near);
    if(i%3===1)return dock(m,q,r,h,i,near);
    const deck=apron(m,r,near);
    const n=r<29?3:4,w=.538*r/n;
    const top=min(near?28:69,max(8,h*.82));
    const accent=i%2?oxide:0x317188;
    const beam=top+1.238;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*w*2.186;
      const c=tint(0xbdb7aa,q(.851,1.141));
      const b=deck.at(x,0,-.163*r);
      b.turn([[0,w*.918,iron],[.072*top,w,steel],[.166*top,w,c],[.179*top,w,accent],
        [.301*top,w,accent],[.302*top,w,c],[.883*top,w,c],[.894*top,w+.094,steel],
        [.909*top,w+.094,steel],[.92*top,w,c],[top-.182,w*.289,c],[top,w*.244,iron]],
        near?12:9,M.metal,false,true);
      b.box(0,top+.338,0,.986,.918,.941,iron,M.metal);
      if(near){
        for(const s of both)rod(b,[s*.292,.21,w+.036],[s*.292,top*.881,w+.036],.049,steel);
        for(let l=1;l<top*.86;l+=.651)b.box(0,l,w+.024,.701,.079,.124,sun,M.metal);
        if(j%2===0){
          rod(b,[w*.64,0,w*.824],[w*.64,.567*top,w*.824],.206,oxide);
          rod(b,[w*.64,.568*top,w*.824],[0,.581*top,w*.897],.199,oxide);
        }
      }
    }
    deck.box(0,beam,-.163*r,1.113*r,1.041,1.353,slate,M.metal);
    for(const s of both)deck.box(0,beam+.681,-.163*r+s*.585,1.143*r,.287,.138,sun,M.metal);
    if(near){
      const width=min(3.233,r*.136);
      for(const s of both){
        const edge=deck.at(s*.476*r,0,r*.126);
        const c=s===1?oxide:0x1d7f87;
        for(let l=0;l<3;l++){
          const b=edge.at(l*.998-1.127,0,0);
          b.turn([[0,.433,iron],[.133,.471,c],[.441,.486,c],[.485,.505,ivory],
            [.655,.504,ivory],[.688,.493,c],[1.046,.463,c],[1.103,.484,iron]],8,M.metal,false,true);
        }
        rod(edge,[0,0,0],[0,4.466,0],.109,sun);
        edge.box(0,4.42,0,1.156,.375,.511,iron,M.metal);
        face(edge,0,4.414,.264,.956,.261,light,M.light);
      }
      adult(deck.at(.17*r,0,.185*r,1.271),1.826,0xfc8b0d,ink,1);
      for(let j=0;j<4;j++){
        const a=deck.at((j-1.5)*width*1.774,0,r*.344);
        for(let k=0;k<1+(j+i)%2;k++){
          const tone=pick(q,[0x2d8192,0xc34029,0xd78c22,0x275484]);
          const p=a.at(0,k*width*.711,0);
          p.box(0,width*.362,0,1.712*width,.68*width,.661*width,tone,M.metal);
          for(let l=-6;l<=6;l++)face(p,l*.122*width,.372*width,.333*width,.059*width,.578*width,tint(tone,.76));
          face(p,.313*width,.376*width,.337*width,.316*width,.211*width,ivory);
        }
      }
    }
  }

  // Both rails and their ties follow a single closed figure. The supports
  // meet the dipped rail at its actual sample, including the return curve.
  function coaster(m,q,r,h,near){
    const deck=apron(m,r,near,2.638,true);
    const n=near?36:24,phase=q(-PI,PI);
    const v=min(r*.877,max(8,h));
    const at=(i,t)=>{
      const a=i*TAU/n;
      const x=cos(a),z=sin(a);
      const y=.496+.198*cos(3*a+phase)+.118*sin(4*a+phase)-.116*z;
      return [(.564*r+t)*x,1.321+v*y,(.393*r+t)*z];
    };
    const c=pick(q,[0xdd373f,0x087582,0xe27019]);
    for(let i=0;i<n;i++){
      const a=at(i,0),l=at(i,-.726),u=at(i,.726);
      const left=at(i+1,-.726),right=at(i+1,.726);
      deck.quad(l,u,right,left,ivory,M.metal);
      const under=p=>[p[0],p[1]-.568,p[2]];
      deck.quad(u,under(u),under(right),right,c,M.metal);
      deck.quad(l,under(l),under(left),left,oxide,M.metal);
      if(near){
        rod(deck,u,right,.081,i%4===0?light:sun,i%4===0?M.light:M.metal);
        rod(deck,l,u,.121,iron);
      }
      if(i%2!==0)continue;
      for(const s of both){
        const p=at(i,1.337*s),f=[p[0],.116,p[2]];
        const tr=s>0?u:l;
        rod(deck,f,under(tr),.141,c);
        if(near){
          rod(deck,f,[a[0],.732*a[1],a[2]],.094,iron);
          deck.box(f[0],.216,f[2],.611,.452,.59,steel,M.metal);
        }
      }
      if(near){
        const g=at(i+2,1.337);
        rod(deck,[g[0],.354,g[2]],under(u),.103,iron);
        rod(deck,under(l),under(u),.162,slate);
      }
      if(i!==6&&i!==8&&i!==10)continue;
      const a1=at(i,-.568),a2=at(i+1,-.568),b1=at(i,.568),b2=at(i+1,.568);
      const up=p=>[p[0],p[1]+.867,p[2]];
      const ring=[a1,b1,b2,a2];
      for(let j=0;j<4;j++){
        const s=ring[j],t=ring[(j+1)%4];
        deck.quad(s,t,up(t),up(s),j%2?sun:oxide,M.paint);
      }
      deck.quad(up(a1),up(b1),up(b2),up(a2),0x6a2a3d,M.fabric);
    }
    const p=deck.at(0,0,0);
    p.turn([[0,1.383,0xb36a40],[.678,1.377,ivory],[.781,1.582,oxide],
      [v*.568,.457,ivory],[v*.71,.279,sun]],8,M.metal);
    p.rod([0,v*.668,0],[0,v*.734,0],.833,.248,light,M.light,8,true);
  }

  function marquee(m,q,rise,w,near,accent){
    const n=near?16:12;
    const point=(i,f,y)=>[cos(TAU*i/n)*w*f,y,sin(TAU*i/n)*w*f];
    const y=rise*.512;
    m.turn([[0,w*.946,oxide],[.238,w*.988,stone],[.458,w*.994,ivory]],
      n,M.wood,false,true);
    const crown=[0,rise,0];
    for(let i=0;i<n;i++){
      const c=i%2?ivory:accent;
      const e=point(i,1,y),f=point(i+1,1,y);
      const a=point(i,.386,y+(rise-y)*.264),b=point(i+1,.386,y+(rise-y)*.264);
      m.quad(e,a,b,f,c,M.fabric);
      m.tri(a,crown,b,c,M.fabric);
      const l=point(i,1,y-.543),u=point(i+1,1,y-.543);
      m.quad(e,f,u,l,tint(c,.87),M.fabric);
      m.tri(l,u,point(i+.5,.987,y-.84),tint(c,.84),M.fabric);
      if(i%2===0){
        const p=point(i,.853,.365),q=point(i,.853,y+.127);
        rod(m,p,q,.123,ivory,M.wood);
      }
      if(near){
        const g=point(i+.5,.996,y-.242);
        m.box(...g,.237,.196,.231,light,M.light);
      }
    }
    if(near){
      const tube=pick(q,[0x1199aa,0xc82645,0xfaaa0e]);
      m.turn([[.423,.452,steel],[y,.304,sun]],7,M.metal);
      for(let j=0;j<6;j++){
        const c=j%2?tube:sun;
        const b=m.at(0,0,0,TAU*j/6).at(0,.428,w*.638);
        b.turn([[0,.294,iron],[.398,.256,iron],[.412,.752,c],
          [1.052,.953,c],[1.129,.982,ivory],[1.144,.887,ivory],[.801,.754,ink]],8,M.paint,false,true);
      }
    }
    rod(m,[0,rise-.152,0],[0,rise+2.76,0],.071,sun);
    m.tri([0,rise+1.12,0],[2.608,rise+1.948,.327],[0,rise+2.74,0],accent,M.fabric);
  }

  function pier(m,q,r,h,i,near){
    if(i%5===1)return coaster(m,q,r,h,near);
    if(i%5===0)return spit(m,q,r,min(h,14),true);
    const deck=apron(m,r,near,1.972,true);
    const c=pick(q,[0xcd2447,0xf4910e,0x079a96,0xab408f]);
    const v=max(8,min(h,34,.986*r));
    if(i%5===2){
      const y=min(max(h,15),1.893*r);
      deck.turn([[0,r*.214,iron],[1.46,r*.197,c],[1.521,r*.151,ivory],[.739*y,r*.084,ivory],
        [.758*y,r*.086,sun],[.773*y,r*.21,c],[.851*y,r*.225,c],
        [.876*y,r*.236,light],[.898*y,r*.201,ivory],[.964*y,r*.121,c],[y,.092,sun]],
        12,M.paint,false,true);
      for(let l=0;l<8;l++){
        const a=deck.at(0,0,0,l*TAU/8);
        const t=l%2?.409:.581;
        const p=[0,y*.783,.195*r],v=[0,y*t,.372*r];
        rod(a,p,v,.079,steel);
        a.box(...v,1.33,.524,.854,l%2?c:blue,M.paint);
        if(near){
          a.box(0,v[1]+.383,v[2],1.109,.364,.786,light,M.light);
          rod(a,[0,y*.162,r*.139],[0,y*.705,r*.101],.119,c);
        }
      }
    }else{
      const n=i%5===3?1:2;
      for(let j=0;j<n;j++){
        const p=deck.at((j-(n-1)*.5)*.622*r,0,-r*.087);
        marquee(p,q,v*(j?.691:1),r*(n>1?.275:.397),near,j?blue:c);
      }
    }
    if(!near)return;
    for(const s of both){
      const a=deck.at(s*r*.476,0,.352*r);
      a.box(0,.493,0,2.727,.983,1.375,ivory,M.wood);
      a.box(0,1.031,0,2.839,.144,1.665,oxide,M.wood);
      parasol(a.at(0,0,-.351),q,3.376,c);
      lantern(deck.at(s*r*.269,0,.499*r),4.217,light);
    }
  }

  // An inclined, hollow lens facing the canal. The rim is lit along its
  // inner edge while the back remains a separate brushed metal housing.
  function lens(m,r,c,near){
    const n=near?20:14;
    const at=(i,t,z)=>{
      const a=i*TAU/n;
      return [cos(a)*r*t,sin(a)*r*t,z*r+.113*r*cos(a)];
    };
    for(let i=0;i<n;i++){
      const j=i+1;
      const trim=i%5?c:ivory;
      m.quad(at(i,.81,.127),at(j,.81,.127),at(j,.898,.127),at(i,.898,.127),trim,M.light);
      m.quad(at(i,.898,.127),at(j,.898,.127),at(j,1,.057),at(i,1,.057),steel,M.metal);
      m.quad(at(i,1,.057),at(j,1,.057),at(j,.992,-.093),at(i,.992,-.093),iron,M.metal);
      m.quad(at(i,.992,-.093),at(j,.992,-.093),at(j,.834,-.152),at(i,.834,-.152),slate,M.metal);
      m.quad(at(i,.834,-.152),at(j,.834,-.152),at(j,.81,.127),at(i,.81,.127),ink,M.metal);
      if(near&&i%2===0)rod(m,at(i,.954,.101),at(i,1.097,.157),.112,ivory,M.light);
    }
  }

  function scimitar(m,q,w,h,near,c,sign){
    const g=pick(q,[0x284766,0x44326c,0x205d70,0x3f5682]);
    const rings=near?11:7;
    const point=(j,r,y)=>{
      const a=j*TAU/8,ex=cos(a),ez=sin(a);
      const bend=sign*w*(.113*sin(PI*y)+.906*y*y*y);
      return [w*ex*r+bend,h*y+.217*w*ex*sign*y,w*ez*r*.726,tint(g,.84+.246*y)];
    };
    let last;
    const crown=(i,t,offset=0)=>{
      const y=(i+offset)/rings;
      const radius=.924-.376*y+.126*cos(y*TAU);
      return Array.from({length:8},(_,j)=>point(j,radius+t,y));
    };
    for(let i=0;i<=rings;i++){
      const current=crown(i,0);
      if(i){
        const band=crown(i,.024,-.168);
        m.skin([last,band],M.glass,false);
        m.skin([band,current],i%4?M.metal:M.light,false);
        if(near||i%2===0){
          for(let j=1;j<=3;j++){
            const a=crown(i,.084,-.172)[j],b=crown(i,.087,-.026)[j];
            const d=crown(i,.084,-.172)[j-1],e=crown(i,.087,-.026)[j-1];
            m.quad(a,b,e,d,i%3===0?ivory:c,M.light);
          }
        }
        const u=sign>0?0:4;
        rod(m,last[u].slice(0,3),current[u].slice(0,3),w*.047,c,M.light);
      }
      last=current;
    }
    const p=[.906*sign*w,h,0,steel];
    m.cap(last,p,M.metal);
    const mast=m.at(p[0],p[1],0);
    mast.turn([[0,w*.294,iron],[.141*w,w*.29,steel],[w*.196,w*.139,c],
      [w*.669,w*.024,c]],7,M.light);
  }

  function harbourShell(m,q,r,h,near){
    const deck=apron(m,r,near,1.636);
    const c=pick(q,[aqua,0xffdb71,0xe29cff]);
    const n=near?12:8;
    const rise=min(h*.639,r*.96);
    for(let j=-1;j<=1;j++){
      const a=deck.at(0,0,r*(j*.281-.04));
      const x=j*.138*r,y=(j===0?1:.681)*rise;
      const at=(i,t)=>{
        const u=(i/n-.5)*2;
        return [r*u*.489+x,y*(1-u*u)+1.122+r*t*.27*(.916-u*u),t*r*.125];
      };
      for(let i=0;i<n;i++){
        const s=at(i,1),e=at(i+1,1);
        const u=at(i,-1),v=at(i+1,-1);
        a.quad(s,e,v,u,i%2?steel:0x9ebdce,M.metal);
        rod(a,s,e,near?.166:.264,c,M.light);
        if(near)rod(a,s,u,.096,slate);
        const p=[s[0],.024,s[2]],f=[e[0],.024,e[2]];
        a.quad(p,f,e,s,(i+j)%3===0?0x2a6676:0x2e4569,M.glass);
        a.quad([u[0],0,u[2]],[v[0],0,v[2]],v,u,iron,M.metal);
        if(near||i%2===0)rod(a,s,p,.097,ivory);
      }
    }
    if(!near)return;
    for(const s of both){
      const arch=deck.at(s*r*.302,0,r*.479);
      for(let j=-1;j<=1;j++){
        arch.box(j*1.214,1.356,0,1.037,2.704,.301,ink,M.metal);
        face(arch,j*1.214,1.397,.163,.744,2.427,j?blue:c,j?M.glass:M.light);
        face(arch,j*1.214,1.157,.19,.744,.116,ivory);
      }
      arch.box(0,2.738,0,4.228,.122,1.716,c,M.light);
      lantern(deck.at(s*r*.529,0,.419*r),3.48,c);
    }
  }

  function spindle(m,q,r,h,near){
    const a=apron(m,r,near,1.639);
    const w=min(.415*r,.389*h),c=pick(q,[rose,aqua,0xffce42]);
    a.turn([[0,w*.514,iron],[.061*h,w*.472,steel],[.303*h,w*.193,slate],
      [h*.616,w*.138,ink],[h*.674,w*.341,slate],[h*.736,w,steel],
      [h*.79,w*.95,ink],[h*.866,w*.391,slate],[h*.922,w*.118,iron],
      [h,.114,ivory]],near?16:10,M.metal);
    const teeth=near?16:10;
    for(let j=0;j<teeth;j++){
      const b=a.at(0,0,0,j*TAU/teeth);
      const p=[0,h*.732,w],e=[0,h*.809,w*.902];
      rod(b,p,e,.117,ivory);
      if(j%2===0)rod(b,[0,0,.624*w],[0,h*.697,w*.561],.162,c,M.light);
      if(near){
        const r=w*.314;
        face(b,0,h*.764,w*.998,r,.035*h,j%4?c:ivory,M.light);
      }
    }
    for(const t of [.22,.39,.468,.62,.728,.812]){
      const f=t>.7?1.034:t>.6?.366:t>.31?.213:.298;
      a.turn([[h*t,w*f,c],[h*t+.589,w*(f+.026),c]],teeth,M.light,false,true);
    }
  }

  function optic(m,q,r,h,i,near){
    if(i%6===0)return skyline(m,q,r,max(18,h),i,near);
    if(i%6===3)return harbourShell(m,q,r,h,near);
    if(i%6===5)return spindle(m,q,r,h,near);
    const a=apron(m,r,near,2.553);
    const c=pick(q,[aqua,0xff558c,0x61cbff,0xd18cff]);
    const y=max(h,14),pair=i%3!==0;
    const side=i%2?1:-1;
    const w=pair?.208*r:.322*r;
    const t=a.at(pair?-.312*r*side:-.158*r*side,0,-.116*r);
    scimitar(t,q,w,y,near,c,side);
    if(pair)scimitar(a.at(.318*r*side,0,-.085*r),q,.186*r,y*q(.472,.758),near,rose,-side);
    if(i%6===2){
      const canopy=a.at(0,0,r*.268);
      canopy.turn([[0,.436*r,slate],[2.181,r*.454,ink],[2.436,r*.507,steel],
        [2.774,.521*r,c],[2.933,.511*r,steel],[4.663,r*.217,iron]].map(v=>[...v,0,0,.444]),
        13,M.metal,false,true);
      if(near){
        for(let j=0;j<9;j++){
          const g=canopy.at(0,0,0,(j-4)*.343),s=cos((j-4)*.343);
          const z=.421*r/Math.hypot(s/.444,sin((j-4)*.343));
          ledge(g,0,1.173,z,min(1.11,r*.052),1.843,.472,j%3===0?ivory:c,M.light);
          face(g,0,1.253,z+.493,.186,1.682,iron);
        }
      }
      return;
    }
    const x=pair?-.152*r*side:.024*r*side;
    const lensRadius=min(.269*r,y*.243);
    lens(a.at(x,y*.639,.211*r),lensRadius,c,near);
    for(const s of both){
      const b=a.at(0,0,r*.365);
      rod(b,[s*r*.316,.763,0],[x+s*lensRadius*.776,.639*y-.577*lensRadius,-.146*r],
        min(.681,r*.031),steel);
      if(near){
        b.box(.497*r*s,1.982,0,.427,4.117,.569,iron,M.metal);
        b.box(.497*r*s,2.487,.306,.32,3.349,.075,c,M.light);
        b.box(.526*r*s,.481,0,r*.217,.891,1.925,slate,M.metal);
        for(let l=0;l<4;l++){
          const g=b.at(s*(.381+.066*l)*r,0,1.139);
          g.box(0,.433,0,.572,.884,.442,iron,M.metal);
          g.box(0,.768,.224,.426,.122,.043,l%3?c:rose,M.light);
        }
      }
    }
    if(near){
      const z=.386*r;
      a.box(0,.514,z,.713*r,1.03,1.764,iron,M.metal);
      a.box(0,1.099,z,.729*r,.109,1.796,c,M.light);
      for(let j=-4;j<=4;j++){
        const w=.074*r;
        face(a,w*j,.49,z+.906,.784*w,.28,j%2?steel:slate,M.metal);
        face(a,w*j,.498,z+.929,.425*w,.081,c,M.light);
      }
    }
  }

  // A city block is stepped back in section. Omit the secondary panes
  // on the distant curtain walls and keep the warm lit offices grouped.
  function cityBlock(m,q,w,d,h,near,c){
    const glazing=pick(q,[0x315275,0x444868,0x274958,0x284967]);
    const cladding=pick(q,[0x608499,0x877678,0xc0c7ca,0x466579]);
    const rows=min(19,max(4,Math.round(h/3.639))),dy=h/rows;
    const offsets=q()<.325?[0,.82,1]:[0,.34,.86,1];
    let span=w;
    for(let i=1;i<offsets.length;i++){
      const lo=h*offsets[i-1],hi=h*offsets[i];
      const y=lo*.5+hi*.5;
      const z=d*span/w;
      m.box(0,y,0,span*2,hi-lo,z*2,cladding,ashlar);
      m.box(0,hi,0,span*2.081,.322,z*2.085,iron,M.metal);
      const n=max(1,Math.round((hi-lo)/dy)),step=(hi-lo)/n;
      for(let j=0;j<4;j++){
        const a=m.at(0,lo,0,j*PI*.5);
        const b=j%2?z:span,f=j%2?span:z;
        for(let l=0;l<n;l++){
          const y=(l+.476)*step;
          face(a,0,y,f+.025,1.881*b,.69*step,glazing,M.glass);
          if(q()<.42){
            const x=q(-.62,.62);
            face(a,x*b,y,f+.042,b*q(.197,.516),.605*step,
              q()<.512?light:0x83deed,M.light);
          }
        }
        if(near){
          const n=max(3,Math.floor(b*.799));
          for(let l=1;l<n;l++){
            face(a,(l/n-.5)*b*1.998,(hi-lo)*.5,f+.055,.118,hi-lo,cladding);
          }
        }
        if(i===offsets.length-1)face(a,0,hi-lo-.298,f+.082,b*1.942,.186,c,M.light);
      }
      span*=i===1?.851:.716;
    }
    m.box(w*.113,h+.746,0,w*.821,1.623,d*.47,steel,M.metal);
    if(q()<.663){
      m.rod([0,h,0],[0,h*1.157,0],.246,.092,iron,M.metal,6);
      m.box(0,h*1.156,0,.387,.362,.377,rose,M.light);
    }
  }

  function viaduct(m,q,r,h,i,near){
    const side=i%2?1:-1;
    const y=max(6.88,min(h*.31,r*.439,12));
    const girder=min(1.019,y*.142);
    const half=.76*r,depth=.129*r;
    const n=r<23?2:3;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*r*1.193/n;
      const tower=m.at(x,0,-.196*r);
      tower.turn([[-4.993,2.073,iron],[-.424,2.015,slate],[.241,1.836,steel],
        [.418,1.694,0xaab3b7],[y*.722,1.219,fog],[y-girder,1.698,stone]],7,ashlar);
      tower.box(0,y-girder*.922,0,3.717,girder*.794,depth*2.31,stone,ashlar);
      tower.box(0,y+3.786,depth*.883,.173,8.514,.18,steel,M.metal);
      tower.box(0,y+7.884,0,.181,.196,depth*2.128,ink,M.metal);
      if(near&&j===0){
        const p=tower.at(0,y+4.235,depth*.942);
        p.box(0,0,0,1.008,2.443,.501,iron,M.metal);
        for(let j=0;j<3;j++){
          const c=j===i%3?[0xd13421,0xf5ab0e,0x51f7a8][j]:ink;
          p.rod([0,.66-.639*j,.196],[0,.66-.639*j,.34],.271,.272,c,M.light,7,true);
        }
      }
    }
    const a=m.at(0,y,-.196*r);
    a.box(0,-girder*.303,0,2*half,girder*.876,depth*2,steel,M.metal);
    for(const s of both){
      a.box(0,.141,s*depth,half*2.027,.276,.617,ivory,ashlar);
      a.box(0,.249,s*.771,half*2,.128,.145,ink,M.metal);
      a.box(0,7.681,s*.693,half*2,.077,.081,ink,M.metal);
      if(near){
        a.box(0,1.061,s*depth,half*2,.124,.147,oxide,M.metal);
        for(let k=-8;k<=8;k++)a.box(.122*half*k,.643,s*depth,.098,.971,.133,slate,M.metal);
      }
    }
    const deck=apron(m.at(0,0,.292*r),.437*r,near,1.916);
    const w=.265*r,d=.106*r;
    deck.box(0,1.883,0,w*2,3.776,d*2,ivory,stucco);
    hip(deck,0,3.774,0,2.416*w,d*2.631,d*.496,d*.591,slate);
    for(let j=-2;j<=2;j++){
      const x=j*.362*w;
      face(deck,x,1.768,d+.009,w*.318,3.42,oak,M.wood);
      face(deck,x,2.315,d+.026,w*.231,1.704,j?light:ink,M.light);
      if(near)for(let l=-1;l<=1;l++)face(deck,x,2.183+l*.47,d+.05,w*.244,.067,oak);
    }
    if(!near)return;
    for(const s of both){
      const buffer=a.at(s*half*.932,.175,0);
      for(const j of both){
        rod(buffer,[-s*.941,.089,j*.784],[0,1.187,j*.784],.139,oxide);
        buffer.box(0,.576,j*.782,.331,1.331,.162,oxide,M.metal);
      }
      buffer.box(0,1.142,0,.343,.332,2.278,ivory,M.metal);
    }
    const sign=deck.at(w*.771*side,0,d+.316);
    sign.box(0,3.687,0,.93,2.261,.396,oxide,M.paint);
    for(let j=-1;j<=1;j++)face(sign,0,3.683+j*.601,.219,.558,.286,ivory,M.light);
    for(const s of both)lantern(deck.at(w*.694*s,0,d+.81),3.248,light);
    adult(deck.at(.215*w,0,d+.745,-.719),1.619,oxide,slate,1);
  }

  function city(m,q,r,h,i,near){
    if(near&&i%3===0)return viaduct(m,q,r,h,i,true);
    const a=apron(m,r,near);
    const n=near?(r>28?3:2):3;
    const pitch=r*1.349/n;
    const c=pick(q,[0x54f1f8,0xff4488,0xff9f29,0x9bf1c1]);
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*pitch;
      const w=pitch*q(.318,.467);
      const y=max(11.538,h*(j===i%n?1:q(.382,.863)));
      const b=a.at(x,0,r*q(-.22,-.11));
      cityBlock(b,q,w,min(r*.284,w*1.612),y,near,c);
      if(near){
        const z=r*.323;
        const booth=a.at(x,0,z);
        const glass=pick(q,[0xffb56b,0x9de8db,0xb4dcff]);
        booth.box(0,1.587,0,pitch*.884,3.232,3.11,ink,M.metal);
        booth.box(0,3.345,0,pitch*.924,.462,3.427,slate,M.metal);
        for(let l=-1;l<=1;l++){
          face(booth,l*pitch*.244,1.219,1.573,pitch*.223,2.132,glass,M.light);
          face(booth,l*pitch*.244,1.464,1.612,pitch*.214,.117,ink);
        }
        ledge(booth,0,2.722,1.581,pitch*.779,.536,.17,j%2?c:rose,M.light);
        for(let l=0;l<4;l++){
          const x=pitch*(l-1.5)*.136;
          face(booth,x,2.722,1.775,pitch*(l%2?.057:.116),.282,ink);
        }
        booth.box(-pitch*.386,4.382,1.779,1.338,4.308,.395,j%2?oxide:blue,M.paint);
        for(let l=-2;l<=2;l++)face(booth,-pitch*.386,4.33+l*.708,1.995,.721,.328,ivory,M.light);
      }
    }
    if(near)for(const s of both){
      lantern(a.at(r*.526*s,0,.483*r),4.624,s>0?light:aqua);
    }
  }

  function pavilion(a,q,r,h,near,c){
    const y=max(5.337,h*.469),hue=pick(q,[0x3f8b82,0x236080,0x397d83]);
    const d=.718*r;
    a.box(0,y*.5,0,2*r,y,2*d,c,ashlar);
    a.box(0,y,0,2.184*r,.473,2.183*d,ivory,ashlar);
    for(let i=0;i<4;i++){
      const b=a.at(0,0,0,i*PI*.5);
      const n=i%2?2:3;
      const w=i%2?d:r,z=i%2?r:d,spacing=1.849*w/n;
      for(let j=0;j<n;j++){
        const x=spacing*(j-(n-1)*.5);
        if(near&&i!==2){
          const tall=min(y*.769,7.88);
          arch(b,x,.243,z+.013,min(.673*spacing,tall*.711),tall,ivory,iron,.173,.147,6);
          ledge(b,x,tall*.297,z+.023,.101,tall*.474,.149,stone);
        }else face(b,x,.426*y,z+.029,spacing*.484,.54*y,iron);
      }
    }
    const w=d*.918,top=max(2.69,h-y);
    a.turn([[y+.151,w*1.084,limestone],[y+top*.158,w,stone],
      [y+top*.301,w,ivory],[y+top*.363,w*1.083,hue],[y+top*.417,w*1.135,hue],
      [y+top*.531,w*1.084,hue],[y+top*.734,w*.767,hue],[y+top*.883,w*.367,hue],
      [y+top*.947,w*.168,sun],[y+top,.097,sun]],near?14:10,tile,false,true);
    if(near){
      for(let j=0;j<10;j++){
        const b=a.at(0,y,0,j*TAU/10);
        face(b,0,top*.22,w*.984,w*.218,top*.132,0x195373,M.glass);
        rod(b,[0,top*.419,w*1.131],[0,top*.525,w*1.091],.061,sun);
        rod(b,[0,top*.525,w*1.091],[0,top*.736,w*.775],.06,sun);
        rod(b,[0,top*.736,w*.775],[0,top*.88,w*.38],.054,sun);
      }
    }
    rod(a,[0,y+top-.131,0],[0,y+top+1.754,0],.068,sun);
    a.rod([0,y+top+.493,0],[0,y+top+.974,0],.416,.25,light,M.light,7,true);
  }

  function citadel(m,q,r,h,i,near){
    if(i%5===3)return barrio(m,q,r,h,near);
    if(i%5===4)return spit(m,q,r,h,true);
    if(i%5===2&&r>18){
      const w=.155*r,span=1.378*r;
      for(let j=-1;j<=1;j++){
        const p=m.at(j*span/3,0,0);
        const deck=vault(p,w,.169*r,6.531,7.13,0xc38963,ivory,near);
        p.box(0,deck+.48,.163*r,span*.331,.944,.545,limestone,ashlar);
        p.box(0,deck+.938,.163*r,span*.333,.223,.62,sun,M.paint);
        if(j)pavilion(p.at(0,deck+.019,-r*.022),q,w*1.149,max(8,h*.431),false,stone);
      }
      return;
    }
    const a=apron(m,r,near,2.572);
    const top=min(h,r*1.262);
    const center=i%2===1;
    const c=pick(q,[0xe59a69,0xefd2a8,0xa96a47,0xf5c88c]);
    if(center){
      pavilion(a.at(0,0,-r*.164),q,r*.274,max(top,12),near,c);
      for(const s of both)pavilion(a.at(s*r*.471,0,-r*.136),q,.141*r,max(8,top*.463),false,c);
    }else{
      for(const s of both)pavilion(a.at(s*r*.334,0,-r*.119),q,.232*r,
        max(9,top*(s>0?.692:1)),near&&s===1,c);
    }
    const count=r<26?7:11;
    const rise=max(3.234,min(top*.236,6.956));
    const span=r*1.188;
    const b=a.at(0,0,r*.26);
    for(let j=0;j<=count;j++){
      const x=(j/count-.5)*span;
      const w=min(.383,r*.021);
      if(near){
        b.at(x,0,0).turn([[0,w*1.683,stone],[.42,w*1.589,ivory],[.53,w,stone],
          [rise-.56,w*.837,stone],[rise-.431,w*1.362,ivory],[rise,w*1.559,ivory]],7,ashlar);
      }else b.box(x,rise*.5,0,w*2,rise,w*2,limestone,ashlar);
    }
    b.box(0,rise+.016,0,span*1.061,.547,1.77,ivory,ashlar);
    b.box(0,rise+.393,0,span*1.072,.243,1.952,sun,M.paint);
    if(near)for(const s of both){
      palm(a.at(r*.382*s,0,.395*r,s*1.13),q(6.78,10.378),q);
      lantern(a.at(r*.195*s,0,.476*r),4.271,light);
    }
  }

  function region(id,sky,count,build,scale){
    const express=id==="express",laser=id==="laser",fair=id==="carnival";
    const dockyard=id==="docklands",crown=id==="crown";
    const phase=fair?3:dockyard?1:crown?4:0;
    atlas.panorama([id],{
      count,sky,
      village(m,type,r,q,world){
        if(id!=="bridges"||type!=="villas")return false;
        // A lower, recessed stone quay leaves the central bridge span
        // visible around the bend, including on the return course.
        const homes=m.at(r*.331,0,r*.211);
        canal(homes,q,r*.625,14.42,3,true);
        world.quay(homes,r*.599);
        return true;
      },
      far(m,q,r,h,i){
        if(h<8.9)return spit(m,q,r,h,fair||crown);
        build(m,q,r,h,i,false);
      },
      middle(m,q,r,d,world,k){
        if(q()<(fair?.195:.087))return false;
        const i=Math.round((d-7)/26)+phase+Math.floor(q(0,5));
        const h=q(.423,1.216)*scale*k;
        build(m,q,r,h,i,true);
        world.quay(m,r*.928);
        return true;
      },
      quay(m,q,r,biome,i,lod,world){
        if(r<12||i%4===0)return false;
        if(!fair&&!laser&&!express&&!crown&&biome==="pine")return false;
        const h=q(.281,.713)*scale;
        build(m,q,r,h,i+phase+Math.floor(q(0,5)),true);
        world.quay(m,r*.962);
        return true;
      }
    });
  }
  region("bridges",[32,46,22,6,16,42,38,19],25,canal,27);
  region("docklands",[18,23,36,41,26,19,15,37],26,terminal,29);
  region("carnival",[13,32,28,47,26,0,0,6],28,pier,27);
  region("laser",[65,147,94,31,86,33,133,61],29,optic,72);
  region("express",[109,68,124,99,51,86,121,37],30,city,58);
  region("crown",[44,52,29,18,53,28,34,13],23,citadel,32);
  atlas.ecology(["bridges","docklands","carnival","laser","express","crown"],{});
})();
