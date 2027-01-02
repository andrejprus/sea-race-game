"use strict";

(() => {
  const {Batch,Model}=SeaRace.sceneryKit;
  // A draw group includes ALL moving submeshes of a given model. Changing
  // detail never loses e.g. the hoist, the jaws or the upper dish.
  function detail(world,a,build) {
    const {x,y,z,yaw}=a.pose;
    const hero=a.meshId.startsWith("landmark/");
    const selector={id:a.stableId,x,z,y:(a.heightRange[0]+a.heightRange[1])*.5,
      size:Math.max(a.footprint.radius,(a.heightRange[1]-a.heightRange[0])*.65),
      radius:Math.hypot(a.footprint.radius,(a.heightRange[1]-a.heightRange[0])*.5),
      hero,field:a.meshId.startsWith("action/"),level:-1};
    for(let lod=2;lod>=0;--lod){
      const offset=world.parts.length;
      const batch=new Batch(null,lod===0?2048:512);
      world.parts.push(batch);
      build(new Model(batch,x,y,z,yaw),lod);
      let triangles=0,bytes=0,moving=0;
      for(let i=offset;i<world.parts.length;i++) {
        const part=world.parts[i];
        if(!part.length)continue;
        part.visibility={selector,lod};
        if(part.motion)moving++;
        triangles+=part.length/3;
        bytes+=40*part.count+4*part.length;
      }
      if(!(triangles>12))throw Error("Empty stage "+a.stableId+" LOD"+lod);
      world.audit.push({stableId:a.stableId,meshId:a.meshId,triangles,lod,bytes,moving});
    }
  }
  function* steps(world) {
    // All recipes register immutable station closures. Nothing is placed by
    // an animation callback. A cancelled selection can discard this iterator.
    const t=world.track, jobs=[];
    const group=(owner,a,build)=>jobs.push([owner,a,build]);
    SeaRace.bathymetry.build(world);
    yield .11;
    SeaRace.channelScene.channel(world,group);
    SeaRace.wayfinding.build(world,group);
    SeaRace.crossings.build(world,group);
    SeaRace.spanScene.build(world,group);
    SeaRace.sources.build(world,group);
    SeaRace.backdrops.build(world,group);
    SeaRace.vignettes.build(world,group);
    const a=world.stations.get(t.id+"/H01");
    group(world,a,(m,lod)=>SeaRace.monuments.build(m,t.id,lod,a.seed,world));
    for(const entry of SeaRace.exhibits.forTrack(t.id)) {
      const o=world.stations.get(entry.stableId);
      if(!o)throw Error("Missing reservation "+entry.stableId);
      group(world,o,(m,lod)=>SeaRace.exhibits.build(m,entry,lod,o.seed,world));
    }
    for(let i=0;i<jobs.length;i++){
      detail(...jobs[i]);
      yield .11+.25*(i+1)/jobs.length;
    }
  }
  function visible(meta,frame,cam,height) {
    if(!meta)return true;
    if(meta.selector.field&&frame.water?.venueEffects===false)return false;
    const g=meta.selector,dx=g.x-cam.eye[0],dy=g.y-cam.eye[1],dz=g.z-cam.eye[2];
    const dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
    const lite=frame.quality==="lite",radius=g.radius,range=g.hero?1100:meta.coast?670:lite?295:510;
    if(meta.bed&&dist>radius+(cam.eye[1]<1?136:88))return false;
    if(dist>range+radius)return false;
    const ax=cam.aim[0]-cam.eye[0],ay=cam.aim[1]-cam.eye[1],az=cam.aim[2]-cam.eye[2];
    const length=Math.sqrt(ax*ax+az*az+ay*ay)||1;
    const forward=(ax*dx+ay*dy+az*dz)/length;
    const angle=Math.tan(cam.fov*.5);
    // Keep an extra cone for the reflected camera and the shadow throw.
    if(forward < -radius-24)return false;
    const axisLength=Math.max(.001,Math.hypot(ax,az));
    const side=Math.abs(dx*az-dz*ax)/axisLength;
    const far=Math.max(0,forward)*angle*(frame.aspect||2);
    if(meta.coast){
      // Conservative support of the box along each horizontal clip plane.
      // Keep space for a projected shadow and the reflected water view.
      const k=angle*(frame.aspect||2);
      const support=(g.dx*(Math.abs(az)+k*Math.abs(ax))+g.dz*(Math.abs(ax)+k*Math.abs(az)))/axisLength;
      return side<=far+support+g.dy*k*Math.abs(ay)/length+(lite?4:24);
    }
    if(side>far+radius*2.7+24)return false;
    if(meta.lod==null)return true;
    const projected=g.size*height/(Math.max(5,dist)*Math.max(.15,angle));
    const coarse=lite?100:frame.quality==="low"?69:39;
    const fine=lite?440:frame.quality==="low"?246:153;
    // The full-resolution geometry takes over later on compact displays,
    // with an overlap on each boundary that prevents frame-to-frame flicker.
    g.level=projected>fine*(g.level===0?.85:1.08)?0:projected>coarse*(g.level<=1?.84:1.07)?1:2;
    return meta.lod===g.level;
  }
  // Dust and mist use a separate, bounded transparency pass. Split mixed
  // meshes once when loading. Preserve the visibility selector and time
  // function shared with the solid emitter.
  function layers(batches) {
    const list=[];
    for(const mesh of batches) {
      if(!mesh.veil){list.push(mesh);continue;}
      const {vertices:v,indices:f}=mesh;
      const opaque=[],cloud=[];
      for(let j=0;j<f.length;j+=3) {
        const mat=v[f[j]*10+9];
        (mat===43||mat===63?cloud:opaque).push(f[j],f[j+1],f[j+2]);
      }
      if(opaque.length) list.push({...mesh,veil:false,indices:new Uint32Array(opaque)});
      if(cloud.length) list.push(opaque.length?{...mesh,indices:new Uint32Array(cloud)}:mesh);
    }
    return list;
  }
  function distance(visibility,m,eye) {
    const c=visibility?.selector;
    const dx=(c?.x??m[12])-eye[0],dy=(c?.y??m[13])-eye[1],dz=(c?.z??m[14])-eye[2];
    return dx*dx+dy*dy+dz*dz;
  }
  SeaRace.staging=Object.freeze({steps,visible,layers,distance});
})();
