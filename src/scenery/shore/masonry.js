(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const { TAU, M, tint, mix } = kit;
  const brick = 44, rubble = 45, tile = 46, stucco = 47, turf = 48, ashlar = 49;
  const both = [-1, 1], slate = 0x303e48, trim = 0xfff3d9;

  // Small reliefs have a front, an exposed sill and reveals. Use single
  // planes for glazing set into a recess and for the distant roof courses.
  function face(m, x, y, z, w, h, c, mat = M.matte) {
    const l = x - w / 2, r = l + w, b = y - h / 2, t = b + h;
    m.quad([l,b,z], [r,b,z], [r,t,z], [l,t,z], c, mat);
  }

  function ledge(m, x, y, z, w, h, d, c, mat = M.matte) {
    const a = x - w/2, b = x + w/2, u = y - h/2, v = y + h/2, f = z+d;
    face(m,x,y,f,w,h,c,mat);
    m.quad([a,v,f],[b,v,f],[b,v,z],[a,v,z],tint(c,1.08),mat);
    m.quad([a,u,z],[b,u,z],[b,u,f],[a,u,f],tint(c,.63),mat);
    m.quad([a,u,z],[a,u,f],[a,v,f],[a,v,z],c,mat);
    m.quad([b,u,f],[b,u,z],[b,v,z],[b,v,f],c,mat);
  }

  // A semicircular lintel built out of individual tapering voussoirs,
  // splayed jambs, shaded reveal and an inset pane.
  function arch(m, x, base, z, w, h, frame, inside, depth = .17, rim = .16, n = 10) {
    const r = w / 2, y = base + h - r, top = z + depth;
    face(m,x,(base+y)/2,z,w,y-base,inside);
    for (const s of both) {
      ledge(m,x + s*(r + rim/2), (base+y)/2,z,rim,y-base,depth,frame);
      m.quad([x+s*r,base,top], [x+s*r,y,top],
        [x+s*(r-.11*w),y,z+.005], [x+s*(r-.11*w),base,z+.005],tint(frame,.56));
    }
    const at = (i, radius, dz) => {
      const a = i * Math.PI / n;
      return [x + radius*Math.cos(a),y + radius*Math.sin(a),dz];
    };
    for(let i=0;i<n;i++) {
      const a = at(i,r,top), b = at(i+1,r,top);
      const c = at(i,r+rim,top), d = at(i+1,r+rim,top);
      m.tri([x,y,z], at(i,r,z), at(i+1,r,z), inside);
      m.quad(a,c,d,b,tint(frame,i%2 ? 1 : .91));
      m.quad(c,at(i,r+rim,z),at(i+1,r+rim,z),d,frame);
      m.quad(a,b,at(i+1,r*.806,z+.005),at(i,r*.806,z+.005),tint(frame,.49));
    }
    ledge(m,x,base-.06,z,w+rim*2.7,.12,depth+.07,tint(frame,1.09));
  }

  function windowBay(m,x,y,z,w,h,stone,glazing,near=true) {
    face(m,x,y,z,w+.25,h+.28,tint(stone,.71));
    face(m,x,y,z+.022,w,h,glazing,51);
    face(m,x,y+.31*h,z+.041,w,.082,stone);
    if (!near) return;
    face(m,x,y,z+.043,.074,h,stone);
    face(m,x,y+h*.47,z+.046,w,.06*h,tint(glazing,.62));
    ledge(m,x,y-h/2-.06,z,w+.41,.155,.20,stone);
  }

  function hip(m,x,y,z,w,d,rise,cut,roof,mat=tile) {
    const a=x-w/2,b=x+w/2,i=z-d/2,j=z+d/2;
    const c=a+Math.min(w*.49,cut),e=b-Math.min(w*.49,cut);
    const l=[c,y+rise,z],r=[e,y+rise,z];
    m.quad([a,y,j],[b,y,j],r,l,roof,mat);
    m.quad([b,y,i],[a,y,i],l,r,tint(roof,.9),mat);
    m.tri([a,y,i],[a,y,j],l,roof,mat);
    m.tri([b,y,j],[b,y,i],r,tint(roof,.89),mat);
  }

  function flag(m,h,w,colors) {
    m.rod([0,0,0],[0,h+.25,0],.092,.056,0x899496,M.metal,7,true);
    const band=w*.576/colors.length;
    const point=(i,j)=>[i*w/10,h-j*band-.16*i/10+.11*Math.sin(i*.68),
      Math.sin(i*.86+j*.21)*i*w*.0065];
    for(let j=0;j<colors.length;j++)for(let i=0;i<10;i++)
      m.quad(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),colors[j],M.flag);
  }

  // Split crowns have separate light and shade lobes. Offset the upper
  // layers consistently so both banks seem to experience the same wind.
  function crown(m,q,x,y,z,w,h,leaf,n) {
    const rings = [[-.87,.26,.44],[-.37,.86,.74],[.21,1,1],[.76,.78,1.14],[.94,.37,1.18]];
    const phase=q(0,TAU);
    const rows=rings.map(([e,k,l])=>Array.from({length:n},(_,i)=>{
      const a=phase+i*TAU/n, r=k*w*q(.8,1.17);
      return [x+Math.cos(a)*r+.16*w*e,y+(e+q(-.115,.115))*h,
        z+Math.sin(a)*r,tint(leaf,l*q(.81,1.09))];
    }));
    m.skin(rows,50);
    m.cap(rows.at(-1),[x+.16*w,y+h*1.015,z,leaf],50);
    if (w > 1.14) {
      for (let i=0;i<(n>5 ? 5 : 3);i++) {
        const a=phase+i*2.39996, u=Math.sin(a), v=Math.cos(a);
        const rise=.44*Math.cos(i*3.04+phase), r=w*(.83-.13*rise);
        const variation=.95+.26*Math.sin(phase+2.17*i);
        kit.bough(m,x+r*u,y+h*rise,z+r*v,.44*w*variation,.51*h*variation,
          a,tint(leaf,.93+.42*rise),50);
      }
    }
  }

  // Small folded sprays break up the outer crown against the sky. Each
  // cluster has a darker inner face. The separate seed keeps the positions
  // of nearby trees and buildings identical as foliage detail changes.
  function sprays(m,x,y,z,w,h,leaf,count) {
    const seed=(m.x+x)*853.7+(m.z+z)*2235.89+y*59.7;
    const q=kit.stream(seed);
    for(let i=0;i<count;i++){
      const a=i*2.39996+q(-.37,.37),s=Math.sin(a),c=Math.cos(a);
      const rise=q(-.73,.95),r=w*Math.sqrt(1-rise*rise);
      const u=x+r*s,v=y+h*rise,t=z+r*c,spread=w*q(.19,.36);
      const p=[u-spread*c,v,t+spread*s],b=[u+spread*c,v+.24*spread,t-spread*s];
      const end=[u+s*spread*.81,v+spread*q(.47,.91),t+c*spread*.81];
      const mid=[u+s*spread*.22,v-spread*.59,t+c*spread*.22];
      const col=tint(leaf,q(.86,1.32)+rise*.17);
      const l=[end[0]-.52*c*spread,end[1],end[2]+.52*s*spread];
      const right=[end[0]+.37*c*spread,end[1]+.144*spread,end[2]-.37*s*spread];
      // Share the edge of each folded cluster. Smooth, outward normals
      // reduce flicker and halve the vertex buffer on tree-lined banks.
      const e=m.vertex(p,[s,0,c],tint(col,.89),50);
      m.vertex(mid,[s*.96,-.28,c*.96],tint(col,.79),50);
      m.vertex(l,[s*.8,.6,c*.8],tint(col,1.14),50);
      m.vertex(right,[s*.8,.6,c*.8],tint(col,1.17),50);
      m.vertex(b,[s,0,c],col,50);
      // Join each spray to the inside of its crown, including the small
      // sprays on sparse, five-sided trees at the back of the park.
      m.vertex([x+(u-x)*.49,y+(v-y)*.57-spread*.34,z+(t-z)*.49],
        [s*.6,-.8,c*.6],tint(col,.55),50);
      m.batch.face(e,e+1,e+2);
      m.batch.face(e+1,e+4,e+3);
      m.batch.face(e+2,e+1,e+3);
      m.batch.face(e,e+5,e+4);
    }
  }

  function elm(m,q,h,w,leaf,detail=1) {
    const trunk=0x5c4936;
    m.rod([0,-.45,0],[h*.027,h*.59,0],h*.024,h*.014,trunk,M.wood,5);
    crown(m,q,0,h*.66,0,w,h*.395,leaf,detail?7:5);
    sprays(m,0,h*.66,0,w,h*.395,leaf,detail?14:7);
    if(!detail)return;
    const count=detail===1?3:7;
    for(let i=0;i<count;i++){
      const a=i*TAU/count+q(-.32,.32),x=w*.77*Math.cos(a),z=w*.77*Math.sin(a);
      m.rod([0,h*.25,0],[x,h*.55,z],h*.014,h*.006,trunk,M.wood,4);
      const y=q(.43,.85)*h,r=q(.38,.66)*w,rise=q(.17,.28)*h,c=tint(leaf,q(.78,1.24));
      crown(m,q,x,y,z,r,rise,c,5);
      sprays(m,x,y,z,r,rise,c,detail===1?6:11);
      if(detail>1)m.rod([x,h*.55,z],[x*1.22,y,z*1.22],h*.006,h*.003,trunk,M.wood,4);
    }
  }

  function adult(m,h,coat,legs=slate,pose=0) {
    const skin=0xd49d72;
    const a=m.at(0,0,0,.13*pose);
    for(const s of both){
      a.rod([s*.097*h,.021,pose*s*.16],[s*.049*h,h*.49,0],h*.033,h*.056,legs,M.fabric,4);
      a.rod([s*.112*h,h*.76,0],[s*.155*h,h*(pose===s?.59:.455),-s*pose*.22],
        h*.041,h*.026,coat,M.fabric,4);
    }
    a.turn([[h*.425,h*.105,coat],[h*.737,h*.141,coat],[h*.807,h*.061,coat]],5,M.fabric);
    a.turn([[h*.797,h*.047,skin],[h*.886,h*.08,skin],[h*.944,h*.083,0x46372e],
      [h*.99,h*.034,0x46372e]],6,M.matte);
  }

  function terrace(m,q,w,stories,wall,roof,detail=1) {
    const h=stories*3.23+.6, d=q(8,12), cap=q(2.35,4.2);
    const cornice=mix(wall,trim,.56),type=Math.floor(q(0,6));
    const dark=0x203247;
    m.box(0,h/2-.32,0,w,h+.64,d,wall,stucco);
    m.box(0,h-.19,0,w+.34,.38,d+.53,cornice);
    if(type===0) {
      // Mansard with a continuous zinc skirt and shallow tile cap.
      const ring=(y,w,d,c)=>[[w,y,-d,c],[w,y,d,c],[-w,y,d,c],[-w,y,-d,c]];
      m.skin([ring(h,w*.526,d*.53,slate),ring(h+2.52,w*.432,d*.33,roof)],tile,false);
      hip(m,0,h+2.52,0,w*.883,d*.683,1.26,q(1,3),roof);
    }else{
      hip(m,0,h,0,w+.65,d+.81,cap,type===1?.06:q(1.3,4.2),roof);
    }
    const n=Math.floor(w/2.95);
    if(type===1||type===3) {
      // Gables and attic windows project above the cornice.
      const z=d/2+.24,g=type===1?w*.67:w*.45,rise=type===1?4.7:3.3;
      face(m,0,h+.64,z,g,1.42,wall,stucco);
      m.tri([-g/2,h+1.33,z],[g/2,h+1.33,z],[0,h+rise,z],wall,stucco);
      for(const s of both) {
        m.rod([g*s/2,h+1.33,z],[0,h+rise,z],.18,.18,cornice,M.matte,5);
        face(m,s*.143*g,h+1.31,z+.1,.82,1.46,dark);
      }
      if(type===1)m.rod([0,h+3.1,z],[0,h+3.1,z+.13],.49,.49,slate,M.glass,9,true);
    }
    if(type===4){
      const f=m.at(-w*.343,0,d*.28);
      f.turn([[-.7,2.77,wall],[h,2.77,wall],[h+.25,2.98,cornice],[h+3.37,2.86,wall]],8,stucco,false);
      f.turn([[h+3.37,3.15,slate],[h+3.81,2.56,slate],[h+6.62,1.13,slate],
        [h+8.5,.105,slate]],8,M.metal,false);
      for(const s of [-1,0,1]){
        const arm=f.at(0,0,0,s*TAU/8);
        for(let l=0;l<=stories;l++)face(arm,0,l*3.23+2.16,2.77,.91,1.83,dark,M.glass);
      }
    }
    for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2]){
      const f=m.at(0,0,0,a);
      const side=Math.abs(a)===Math.PI/2, count=side?3:n;
      const span=side?d:w,z=(side?w:d)*.5+.014;
      if(!detail && a===Math.PI)continue;
      if(detail)face(f,0,.43,z,span,.86,tint(wall,.71),ashlar);
      for(let j=0;j<stories;j++){
        if(detail && j>0 && a===0)ledge(f,0,j*3.23+.42,z,span,.16,.13,cornice);
        if(detail && j>0 && a===0 && type===5){
          ledge(f,0,j*3.23+.48,z,span*.57,.21,1.32,cornice);
          face(f,0,j*3.23+1.5,z+1.29,span*.57,.096,slate);
          for(let t=-8;t<=8;t++)face(f,t*span*.0356,j*3.23+1.01,z+1.27,.063,.95,slate);
        }
        for(let i=0;i<count;i++){
          const x=((i+.5)/count-.5)*span,y=2.06+j*3.23;
          const glass=q()<.21 ? 0x7d969c : q()<.36 ? 0x35505b : 0x243b4c;
          if(detail && a===0 && j===0 && i===Math.floor(n/2)){
            arch(f,x,.08,z+.02,1.95,2.95,cornice,0x392e2a,.17,.18,7);
            face(f,x,1.1,z+.04,.063,2,0xa58461);
          }else if(detail && a===0){
            windowBay(f,x,y,z+.022,1.31,1.93,cornice,glass,true);
            if(type===2)for(const s of both)face(f,x+s*.931,y,z+.088,.51,1.99,0x537066,M.wood);
            if(type===3&&!j) {
              f.quad([x-1.11,y+.55,z+1.36],[x+1.11,y+.55,z+1.36],
                [x+1.11,y+.96,z],[x-1.11,y+.96,z],0x883b32,M.fabric);
              face(f,x,y+.48,z+1.36,2.2,.23,trim);
            }
          }
          else {
            face(f,x,y,z+.021,1.26,1.89,glass,51);
            face(f,x,y+.42,z+.038,1.27,.086,cornice);
          }
        }
      }
    }
    for(const s of both){
      m.box(s*w*.25,h+cap-.08,0,.88,2.5,1.17,tint(wall,.78),brick);
      m.box(s*w*.25,h+cap+1.23,0,1.03,.22,1.43,slate);
    }
    if(!detail || type===1 || type===3 || type===4)return;
    for(let i=0;i<Math.floor(w/5);i++){
      const x=(i-(Math.floor(w/5)-1)*.5)*4.5;
      m.box(x,h+.78,d*.31,1.68,1.59,2.21,cornice);
      face(m,x,h+.71,d*.31+1.118,1.04,1.24,0x203642,M.glass);
      hip(m,x,h+1.58,d*.31,2,2.81,.73,.11,roof);
    }
  }

  kit.shore = { brick,rubble,tile,stucco,turf,ashlar,face,ledge,arch,windowBay,hip,
    flag,elm,sprays,crown,adult,terrace,both,slate,trim, cities: Object.create(null) };
})();
