"use strict";

// CPU data only. GPU resources, camera hysteresis and simulation clocks
// belong to a renderer or a race. The same geometry is valid at every
// quality tier, as the cache contains the entire LOD hierarchy.
SeaRace.courseCache=(()=>{
  const worlds=new Map();
  const limit=48*1024*1024, stride=10, tile=78;
  const stats={limit,bytes:0,entries:0,hits:0,builds:0,evicted:0,cancelled:0};
  let job=null,last=null;
  function bytes(items) {
    return items.reduce((total,row)=>total+row.vertices.byteLength+row.indices.byteLength,0);
  }

  // The old single draw for all banks could transform 170k triangles even
  // with the whole town behind the camera. Bin a face once by its centroid.
  // Vertices shared across a border keep the exact original float values.
  function* sectors(base) {
    const {vertices:v,indices:f}=base;
    const bins=new Map(),index=new Uint16Array(f.length/3);
    for(let i=0;i<f.length;i+=3) {
      const a=stride*f[i],b=stride*f[i+1],c=stride*f[i+2];
      const x=Math.floor((v[a]+v[b]+v[c])/(3*tile));
      const z=Math.floor((v[a+2]+v[b+2]+v[c+2])/(3*tile));
      const key=x*65536+z;
      let block=bins.get(key);
      if(!block){
        block={id:bins.size,start:0,cursor:0,length:0};
        bins.set(key,block);
      }
      index[i/3]=block.id;
      block.length+=3;
      if(i%90000===0)yield .74+.028*i/f.length;
    }
    const cells=[...bins.values()];
    let offset=0;
    for(const cell of cells) {
      cell.start=cell.cursor=offset;offset+=cell.length;
    }
    const ordered=new Uint32Array(f.length);
    for(let i=0;i<f.length;i+=3) {
      const cell=cells[index[i/3]];
      ordered[cell.cursor++]=f[i];
      ordered[cell.cursor++]=f[i+1];
      ordered[cell.cursor++]=f[i+2];
    }
    const parts=[],remap=new Uint32Array(v.length/stride), generation=new Uint16Array(remap.length);
    const lookup=new Uint32Array(Math.max(...cells.map(c=>c.length)));
    for(const cell of cells) {
      const tag=cell.id+1;
      const indices=ordered.slice(cell.start,cell.start+cell.length);
      let count=0,x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
      for(let j=0;j<indices.length;j++) {
        const k=indices[j];
        if(generation[k]!==tag) {
          generation[k]=tag;
          remap[k]=count;
          lookup[count++]=k*stride;
        }
        indices[j]=remap[k];
      }
      const vertices=new Float32Array(count*stride);
      for(let j=0;j<count;j++){
        const from=lookup[j],to=j*stride;
        const x=v[from],y=v[from+1],z=v[from+2];
        x0=Math.min(x,x0);x1=Math.max(x,x1);
        y0=Math.min(y,y0);y1=Math.max(y,y1);
        z0=Math.min(z,z0);z1=Math.max(z,z1);
        for(let u=0;u<stride;u++)vertices[to+u]=v[from+u];
      }
      const selector={id:"coast/"+cell.id,x:(x0+x1)*.5,y:(y0+y1)*.5,z:(z0+z1)*.5,
        dx:(x1-x0)*.5+2,dy:(y1-y0)*.5+2,dz:(z1-z0)*.5+2};
      selector.radius=Math.hypot(selector.dx,selector.dy,selector.dz);
      parts.push({vertices,indices,visibility:{selector,coast:true}});
      if(!(tag%6))yield .77+.096*tag/cells.length;
    }
    return parts;
  }

  function* prepare(track,key) {
    yield .03;
    // Moving scenery closes over its coordinates. Exclude the transient
    // water links attached by the simulation from any cached closures.
    const scenery={...track,ramps:track.ramps?.map(p=>({...p}))};
    const scene=yield* SeaRace.scenerySteps(scenery);
    const base=scene.batches[0];
    if(track.plan&&!base.matrix&&!base.visibility&&base.indices.length>15000) {
      const parts=yield* sectors(base);
      scene.batches.splice(0,1,...parts);
    }
    scene.batches=SeaRace.staging.layers(scene.batches);
    yield .88;
    // Keep hardware and base maps local to this exact course signature.
    scene.limit=SeaRace.course.limitMap(track);
    yield .95;
    scene.gantry=SeaRace.course.gantry(track.width,track);
    scene.markers=SeaRace.course.markers(track);
    scene.bytes=bytes(scene.batches)+bytes([scene.gantry])+scene.limit.data.byteLength;
    scene.key=key;
    scene.stats={batches:scene.batches.length,bytes:scene.bytes,
      triangles:scene.batches.reduce((n,b)=>n+b.indices.length/3,0)};
    return scene;
  }
  function abort() {
    if(!job)return;
    job.iterator.return();
    job=null;
    stats.cancelled++;
  }
  function keep(scene,cache=true) {
    last=scene;
    if(!cache||scene.bytes>limit)return;
    worlds.set(scene.key,scene);
    stats.bytes+=scene.bytes;
    while(stats.bytes>limit){
      const [old,layer]=worlds.entries().next().value;
      stats.bytes-=layer.bytes;stats.evicted++;
      worlds.delete(old);
    }
    stats.entries=worlds.size;
  }
  function advance(track,ms=12) {
    const key=SeaRace.course.routeKey(track);
    if(job&&job.key!==key)abort();
    if(last?.key===key)return 1;
    if(worlds.has(key)) {
      last=worlds.get(key);
      worlds.delete(key);worlds.set(key,last);
      stats.hits++;return 1;
    }
    if(!job)job={key,iterator:prepare(track,key)};
    const start=performance.now();
    try {
      do {
        const {value,done}=job.iterator.next();
        if(done){
          job=null;
          stats.builds++;
          keep(value,!!track.plan);
          return 1;
        }
        job.progress=value;
      }while(performance.now()-start<ms);
      return job.progress;
    } catch(error) {
      abort();
      throw error;
    }
  }
  function acquire(track) {
    advance(track,Infinity);
    const selectors=new Map();
    const batches=last.batches.map(b=>{
      if(!b.visibility)return b;
      const source=b.visibility.selector;
      if(!selectors.has(source))selectors.set(source,{...source,level:-1});
      return {...b,visibility:{...b.visibility,selector:selectors.get(source)}};
    });
    return {...last,batches,shores:last.shores.slice()};
  }
  function clear() {
    abort();
    last=null;
    worlds.clear();
    stats.bytes=stats.entries=0;
  }
  const metrics=()=>({...stats,selected:last?.key??null,loading:job?.key??null});
  return Object.freeze({advance,acquire,abort,clear,metrics});
})();
