"use strict";

// The same rails that constrain craft also delimit the channel walls. In
// particular the inner bank ceases to exist *before* the open confluence.
SeaRace.channelScene=(()=>{
  const {M,Model,mix,tint,exhibitTools}=SeaRace.sceneryKit;
  const colours={
    ice:[0x3f8cbc,0xc0e5f4,0xf6fdff,M.ice],snow:[0x4788b0,0xaccfe3,0xfcfbff,M.snow],
    basalt:[0x28272d,0x49393e,0x695456,M.rock],garage:[0x505250,0x989784,0xa8aaa3,M.matte],
    crane:[0x43332a,0x855140,0x1e4d6c,M.metal],roots:[0x282f25,0x574032,0x4e7535,M.wood],
    rocks:[0x233d44,0x6a6e77,0x999e92,M.rock],coral:[0x8c534d,0xc15041,0xe89b8f,M.rock],
    glass:[0x265166,0x6cc6cb,0xe1ffff,M.glass],sluice:[0x41403d,0x635e51,0x777e7f,M.metal],
    timber:[0x322c24,0x614831,0x7d582e,M.wood],shell:[0xd1988e,0xecb8a6,0xffefd4,M.rock],
  };
  function point(row,x,y) {
    return [row.x+row.rx*x,row.y+y,row.z+row.rz*x];
  }
  function base(row,dir,y) {
    const p=row.bar,w=Math.min(row.space*.5-2,3);
    return [p.x+p.rx*w*dir,row.y+y,p.z+p.rz*w*dir];
  }
  function bed(m,a,b,t,j,lod,color,basin) {
    const s=t.venue.side;
    const floor=t.plan.geography.water;
    // The survey already includes both beds and the actual shoal. A
    // second fixed-depth quad here used to cover submerged landmarks.
    if(lod===2)return;
    const p=a.fraction,u=p>.24&&p<.76;
    const w=2+.4*Math.sin(p*29);
    if(u&&floor.growth>.4&&j%3===0) {
      for(let i=0;i<4;i++){
        const side=a.sill*s*(.42+.1*i),x=point(a,side,0),l=point(a,side+.35,0);
        const soil=SeaRace.hydrograph.survey(basin,x[0],x[2]);
        if(soil.depth<2.1)continue;
        x[1]=l[1]=soil.floor-.24;
        const tip=point(b,side-.8,0);
        tip[1]=Math.min(b.y-1.42,soil.floor+1.93+.62*Math.sin(i+j));
        m.tri(x,l,tip,0x4d7864,M.leaf);
      }
    }
    if(!a.core||!b.core)return;
    const rim=v=>.92+.19*Math.sin(1.37*v.s);
    for(const dir of [-1,1]) {
      const wall0=base(a,dir,-4),wall1=base(b,dir,-4);
      const top0=base(a,dir*.68,rim(a)),top1=base(b,dir*.68,rim(b));
      m.quad(wall0,wall1,top1,top0,color[1],color[3]);
      m.quad(top0,top1,base(b,0,rim(b)+w*.19),base(a,0,rim(a)+w*.19),color[2],color[3]);
    }
    if(lod===0&&j%4===0){
      const o=a.bar,y=a.y+1.1;
      const rock=m.at(o.x,y,o.z,o.yaw);
      rock.turn([[-1,.73,color[0]],[.44,.63,color[2]],[1.2,.22,color[1],.21]],5,color[3],false);
    }
  }
  function face(m,t,c,a,b,side,j,lod,palette) {
    const [foot,wall,top,mat]=palette,th=c.thickness,style=c.style;
    const cool=style==="ice"||style==="snow", fire=style==="basalt";
    const cave=cool||fire||style==="cavern"||style==="slate"||style==="timber";
    const texture=style==="glass"||style==="screens", stripe=style==="garage"||style==="crane"||style==="dock";
    const h=c.clearance, roll=Math.sin(j*1.704)*.13;
    const edge=(row,x,y)=>point(row,(row.sill+x)*side,y);
    const full=c.continuous&&!a.window&&!b.window;
    const strata=SeaRace.linings.geology[t.venue.passage];
    if(full&&strata)return SeaRace.linings.stratum(m,t,c,a,b,side,j,lod,strata);
    if(full&&t.venue.passage==="parking")return SeaRace.linings.parking(m,t,c,a,b,side,j,lod);
    if(style==="roots")return SeaRace.linings.rootMat(m,t,c,a,b,side,j,lod);
    if(style==="crane")return SeaRace.linings.quay(m,t,c,a,b,side,j,lod);
    if(style==="coral")return SeaRace.lagoon.bank(m,c,a,b,side,j,lod);
    if(t.venue.passage==="manta")return SeaRace.lagoon.gallery(m,c,a,b,side,j,lod,full);
    const cap=full?h+1.4:1.04;
    const lower=full?1.38:.49;
    const gradient=near=>near?top:wall;
    // The enclosed volume begins 55 centimetres to either side of the
    // coping. Omit the inside surfaces at the shared entrance and exit.
    m.quad(edge(a,-th,-2.5),edge(b,-th,-2.5),edge(b,-th,lower),edge(a,-th,lower),foot,mat);
    m.quad(edge(b,th,-2.5),edge(a,th,-2.5),edge(a,th,cap),edge(b,th,cap),gradient(cave),mat);
    m.quad(edge(a,-th,cap),edge(b,-th,cap),edge(b,th,cap),edge(a,th,cap),top,mat);
    const visible=cave?tint(wall,1+roll):wall;
    if(full&&cave) {
      const p=edge(a,-th,h*.48),q=edge(b,-th,h*.48);
      const low0=edge(a,-th,lower),low1=edge(b,-th,lower),up0=edge(a,-th,cap),up1=edge(b,-th,cap);
      m.tri(p,low0,low1,visible,mat);m.tri(p,low1,q,tint(visible,.89),mat);
      m.quad(p,q,up1,up0,mix(top,wall,.67+roll),mat);
      if(lod!==2&&j%3===0) {
        const col=fire?0xe65322:cool?0x92dbf4:top;
        const x=-th-.038;
        m.quad(edge(a,x,h*.23),edge(a,x,h*.28),edge(b,x,h*.68),edge(b,x,h*.64),col,fire?M.lava:mat);
      }
    } else {
      m.quad(edge(a,-th,lower),edge(b,-th,lower),edge(b,-th,cap),edge(a,-th,cap),visible,mat);
      if(lod!==2&&stripe) {
        const y=full?h*.18:.38;
        m.quad(edge(a,-th-.02,y),edge(b,-th-.02,y),edge(b,-th-.02,y+.27),edge(a,-th-.02,y+.27),
          j%2?t.venue.trim:0xffe7a5,M.paint);
      }else if(full&&lod!==2&&j%2&&style!=="arena") {
        const x=-th-.026;
        const y=texture?h*.58:2.17;
        m.quad(edge(a,x,y),edge(b,x,y),edge(b,x,y+1.15),edge(a,x,y+1.15),
          texture?t.venue.trim:mix(foot,0x203541,.65),texture?M.light:M.glass);
      }
    }
    if(full&&j%5===0&&lod===0) {
      const y=h-.56;
      m.rod(edge(a,-th-.12,y),edge(b,-th-.12,y),.078,.078,cool?0xc0eeff:0xf5c978,M.light,4,true);
    }
    if(a.window!==b.window&&c.continuous){
      const p=a.window?b:a;
      m.quad(edge(p,-th,.97),edge(p,th,.97),edge(p,th,h+1.4),edge(p,-th,h+1.4),wall,mat);
    }
  }
  function vault(m,c,a,b,pal,j,lod) {
    const h=c.clearance, [foot,wall,top,mat]=pal;
    const profile={ice:3.71,snow:2.32,basalt:4.5,slate:2,cavern:5.1,timber:3.4,market:4.9};
    const rise=profile[c.style]??0;
    for(const s of [-1,1]){
      const outside=(row,y)=>point(row,(row.sill+c.thickness)*s,y);
      const z=rise?Math.cos(j*2.7)*.7:0;
      const crown=row=>point(row,0,h+rise+.24);
      const y=h+(rise?1.1+z:.12);
      m.quad(outside(a,y),outside(b,y),crown(b),crown(a),rise?tint(wall,1+z*.3):foot,mat);
      const lid=h+Math.max(1.38,rise)+1;
      m.quad(outside(a,lid),point(a,0,lid),point(b,0,lid),outside(b,lid),top,mat);
      if(lod!==2){
        m.quad(outside(a,h+.7),outside(a,lid),outside(b,lid),outside(b,h+.7),wall,mat);
      }
    }
  }
  function channel(world,group) {
    const t=world.track,c=t.plan.runtime.passage,rows=c.rows,d=t.venue;
    const pal=colours[c.style]??[mix(d.ground,0x173642,.72),mix(d.ground,0x283740,.42),d.ground,M.rock];
    const basin=SeaRace.hydrograph.create(t);
    const bins=[0,.2,.35,.5,.65,.8,1];
    // One static batch per physical reach, combined by material. Do not
    // split a bay at a LOD boundary or the roof can briefly develop a seam.
    for(let i=0;i<6;i++) {
      const a=world.stations.get(t.id+"/F02."+i);
      const start=Math.round((rows.length-1)*bins[i]);
      const end=Math.round((rows.length-1)*bins[i+1]);
      group(world,a,(model,lod)=>{
        const m=new Model(model.batch);
        for(let j=start+1;j<=end;++j){
          const p=rows[j-1],q=rows[j];
          bed(m,p,q,t,j,lod,pal,basin);
          if(p.fraction<c.from||q.fraction>c.to)continue;
          face(m,t,c,p,q,d.side,j,lod,pal);
          if(p.core&&q.core){
            face(m,t,c,p,q,-d.side,j,lod,pal);
            if(c.overhead&&c.continuous&&!SeaRace.linings.geology[d.passage]&&!p.window&&!q.window&&p.s>=c.first&&q.s<=c.last) {
              if(d.passage==="manta")SeaRace.lagoon.wing(m,c,p,q,j,lod);
              else vault(m,c,p,q,pal,j,lod);
            }
          }
        }
        for(const [k,n] of c.spans.entries()) {
          if(n<=start||n>end)continue;
          const q=rows[n];
          const hoist=c.style==="crane"&&k===Math.floor(c.spans.length/2);
          if(lod===2&&k%2&&k!==c.spans.length-1&&!hoist)continue;
          if(hoist)lift(world,m,q,c);
          SeaRace.arcades.rib(m.at(q.x,q.y,q.z,q.yaw),t,q,k,lod);
        }
        // Inside marks remain visible from the opposite mouth. White
        // strips indicate the join. A chevron points along the main reach.
        const s=t.branch.side;
        const p=model.at(-s*(t.widthAt(a.progress,"B")+3.46),0,0);
        const h=3.74, near=i<2||i>3;
        p.rod([0,-2,0],[0,h,0],.22,.16,0x193337,M.metal,6,true);
        p.box(0,h-.3,0,.7,.84,.71,i===0||i===5?0xffbe55:0xd9fff3,M.light);
        if(near&&lod<2)SeaRace.wayfinding?.token(p.at(0,h+1.13,0),c.symbol,d,lod);
      });
    }
  }
  function lift(world,m,q,c) {
    const root=m.at(q.x,q.y,q.z,q.yaw),h=c.clearance;
    const slide=world.move(root,(_,w)=>[0,.21+(w?.route?.aperture??1)*(h+.8),0]);
    slide.box(0,1.67,0,8.6,3.34,3.4,0xd66d2f,M.paint);
    for(let j=0;j<12;j++)slide.box(-4+j*.72,1.65,0,.15,3.47,3.54,0x87401f,M.metal);
    const trolley=h+8.87;
    root.box(0,trolley,0,9.52,1.12,3.8,0xfd992e,M.paint);
    for(const s of [-1,1])for(const x of [-3.75,3.75]) {
      const z=s*1.45;
      slide.box(x,3.48,z,.57,.32,.4,0x242c32,M.metal);
      root.box(x,trolley-.66,z,.81,.39,.66,0x354153,M.metal);
      exhibitTools.rig(world,slide,[x,3.58,z],root,[x,trolley-.79,z],.074,0x233440);
    }
  }
  return Object.freeze({channel});
})();
