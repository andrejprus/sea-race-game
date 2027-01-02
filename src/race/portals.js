"use strict";

// Hollow volumes. Each section has two independent spring lines and an
// optional soffit. The deck, abutments and navigable aperture never share
// a solid bounding box. Contacts use metres along the selected branch.
SeaRace.portals=(()=>{
  function shell(c) {
    const x=(c.x1+c.x2)*.5, z=(c.z1+c.z2)*.5;
    const dx=c.x2-c.x1,dz=c.z2-c.z1,beam=2*c.thickness;
    const length=Math.hypot(dx,dz)+beam;
    return {kind:"wall",id:c.edgeId+"/"+c.side,anchor:c,edgeId:c.edgeId,
      startX:x,startZ:z,startY:c.lower,x,z,vx:0,vz:0,hullY:c.lower,spin:0,
      yaw:Math.atan2(dx,dz),hull:{length,beam},kinematic:true,body:{inverse:0},
      bottom:-.1,top:c.upper-c.lower,radius:length*.5};
  }
  function setup(race) {
    const a=race.track.plan.runtime.passage;
    const sectors=Array.from({length:Math.ceil(a.rows.at(-1).s/12)+1},()=>[]);
    // A detached rider may be far from the craft's sector. Keep each
    // section once for tests against the rider's actual world position.
    const walls=race.route.walls=[];
    for(const wall of a.walls) {
      const row=a.rows[wall.row],body=shell(wall);
      walls.push(body);
      const n=Math.floor(row.s/12);
      for(let j=Math.max(n-1,0);j<=n+1&&j<sectors.length;j++)sectors[j].push(body);
    }
    race.route.shells=sectors;
  }
  function contacts(r,race,dt) {
    const t=race.track,b=t.branch,c=t.plan.runtime.passage;
    if(r.edgeId!=="B"){
      const crossings=t.plan.runtime.crossings;
      if(!crossings.length||r.hullY<t.stillLevel(r.progress)+5.5)return;
      const progress=SeaRace.channels.mod(r.progress,t.length);
      for(const span of crossings) {
        if(Math.abs(span.progress-progress)>span.margin+45)continue;
        // A tick can begin outside the slab. Test the swept length of the
        // bow at the lower face, not the height of the topside equipment.
        const pad=1.5+Math.hypot(r.x-r.startX,r.z-r.startZ);
        const h=SeaRace.viaducts.roof(span,r.x,r.z,Number.isFinite(pad)?pad:1.5);
        if(Number.isFinite(h))ceiling(r,race,h,span.id);
      }
      return;
    }
    if(!r.committed)return;
    const f=(r.progress-(r.lap-1)*t.length-b.split)/b.span;
    const u=t.reverse?1-f:f, s=u*b.length;
    if(s<c.from*b.length-9||s>c.to*b.length+9) return;
    // Curved rails are divided every three metres. A sector also contains
    // either neighbour to include the bow and the swept movement in a tick.
    const sector=race.route.shells[Math.floor(s/12)];
    if(sector&&Math.abs(r.lane)>t.widthAt(r.progress,"B")-.8) {
      for(const body of sector)SeaRace.contacts.collide(r,body,race,dt);
    }
    if(!c.overhead||s<c.first-2.8||s>c.last+2.8) return;
    const j=Math.round(u*(c.rows.length-1));
    if(c.rows[j]?.window&&c.rows[j-1]?.window&&c.rows[j+1]?.window)return;
    ceiling(r,race,t.stillLevel(r.progress)+c.clearance,"B");
  }
  function ceiling(r,race,roof,id) {
    // Include a standing rider, pitch of the bow and a trick at full reach.
    // Impose a downward velocity only on actual upward contact. A dropped
    // wave must not launch the rider again at the end of the ceiling.
    const trick = r.stunt?.active.length ? .58 : 0;
    const reach=2.2+Math.abs(Math.sin(r.trim||0))*r.hull.length*.46+trick;
    const gap=roof-reach-r.hullY;
    if(gap>0||r.hullY>roof+2.5) return;
    const speed=Math.max(0,r.jumpVelocity||0,r.heave||0);
    r.hullY+=gap;
    if(r.freeY!=null)r.freeY+=gap;
    r.jumpVelocity=Math.min(r.jumpVelocity||0,-.18*speed);
    r.heave=Math.min(r.heave||0,r.jumpVelocity);
    if(r.jump)r.jump=Math.max(.001,r.jump+gap);
    if(speed>1)SeaRace.impacts.strike(r,race,"wall",speed/r.body.inverse,"roof/"+id,0,0);
  }
  return Object.freeze({setup,contacts});
})();
