"use strict";

// Triangulate the exact survey used by the hull, in small world-space
// parcels. Adjacent parcels share edge heights and central-difference
// normals. A deep apron closes the horizon below the optical range.
SeaRace.bathymetry=(()=>{
  const {Batch,Model,M,tint,mix}=SeaRace.sceneryKit;
  // Subdivide only the 6 m cells meeting a playable shoal. Patches at a
  // coarse boundary interpolate its two endpoints so they cannot crack.
  function relief(basin,glazed) {
    const {grid:g,shelves,water}=basin;
    const stride=g.pitch*2,half=stride*.5;
    const mask=new Set();
    function key(i,j){return j*g.cols+i;}
    for(const a of shelves) {
      const ext=a.range+stride;
      const i0=Math.max(0,Math.floor((a.x-ext)/stride-g.x0/2));
      const i1=Math.ceil((a.x+ext)/stride-g.x0/2);
      const j0=Math.max(0,Math.floor((a.z-ext)/stride-g.z0/2));
      const j1=Math.ceil((a.z+ext)/stride-g.z0/2);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++) {
        const x=(2*i+g.x0)*g.pitch+half-a.x,z=(2*j+g.z0)*g.pitch+half-a.z;
        const reach=half*(Math.abs(a.fx)+Math.abs(a.fz));
        const u=Math.max(0,Math.abs(x*a.fx+z*a.fz)-reach)/a.length;
        const v=Math.max(0,Math.abs(x*a.rx+z*a.rz)-reach)/a.width;
        if(u*u+v*v<=1)mask.add(key(i,j));
      }
    }
    const tone=mix(water.shallow,0xffdb94,.49);
    const cold=mix(0xdaf6ff,water.deep,.23);
    // Bound curvature error at the narrow end of a ledge. Every cell in
    // this connected mask has the same even stride, including survey seams.
    const narrow=Math.min(...shelves.map(a=>Math.min(a.width,a.length)));
    const n=2*Math.ceil(Math.max(6,64/narrow)),read={},turn={};
    const ice=shelves.some(a=>a.kind==="floe");
    const top=(x,z)=>SeaRace.hydrograph.survey(basin,x,z,turn).floor;
    // Transparent suite roofs share their top surface with the physical
    // step. Keep the opaque seal and the insets visible on software too.
    function panel(x,z) {
      const row=Math.floor(z/2.5);
      const u=x/4+.5*(row&1),v=z/2.5;
      const seam=Math.min(4*Math.abs(u-Math.round(u)),2.5*Math.abs(v-Math.round(v)));
      const light=.5+.5*Math.cos(Math.floor(u)*1.59+row*2.83);
      const shade=mix(0x0d525e,0x59d0cb,light);
      return mix(0xedeaca,shade,Math.min(1,seam*6));
    }
    return {
      marked(i,j){return mask.has(key(i,j));},
      refine(m,tile,i,j){
        const x0=(2*i+g.x0)*g.pitch,z0=(2*j+g.z0)*g.pitch;
        const lt=top(x0,z0),rt=top(x0+stride,z0);
        const lb=top(x0,z0+stride),rb=top(x0+stride,z0+stride);
        const N=!mask.has(key(i,j-1)),S=!mask.has(key(i,j+1));
        const W=!mask.has(key(i-1,j)),E=!mask.has(key(i+1,j));
        for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){
          const x=x0+u*(stride/n),z=z0+v*(stride/n);
          const p=SeaRace.hydrograph.survey(basin,x,z,read);
          const y=v===0&&N?lt+(rt-lt)*u/n:v===n&&S?lb+(rb-lb)*u/n:
            u===0&&W?lt+(lb-lt)*v/n:u===n&&E?rt+(rb-rt)*v/n:p.floor;
          const dx=p.depthX-p.gradeX,dz=p.depthZ-p.gradeZ;
          const f=1/Math.sqrt(1+dx*dx+dz*dz);
          const sand=ice?cold:tone;
          const color=mix(sand,water.deep,Math.min(.92,Math.max(0,(p.depth-.88)/6.7)));
          const fleck=.925+.057*Math.sin(.84*x+.62*z)+.039*Math.cos(x*3.1+z*.74);
          const inset=glazed&&p.depth<2.8;
          const idx=m.vertex([x,y,z],[dx*f,f,dz*f],inset?panel(x,z):tint(color,fleck),inset?M.skylight:M.bed);
          if(u&&v) {
            tile.face(idx-n-2,idx-1,idx);
            tile.face(idx-n-2,idx,idx-n-1);
          }
        }
      },
    };
  }
  function build(world) {
    const t=world.track;
    const basin=SeaRace.hydrograph.create(t);
    const {grid:g,water}=basin;
    const {cols:N,rows:R,x0,z0,pitch:h,level,depth}=g;
    const side=24, stride=2, rim=side*h;
    const glazed=t.venue.passage==="manta";
    const patch=basin.shelves.length?relief(basin,glazed):null;
    const surface=i=>(level?level[i]:0)-depth[i];
    const pale=mix(t.venue.ground,water.shallow,.22);
    const trough=mix(t.venue.ground,water.deep,.72);
    const rock=mix(water.deep,t.venue.ground,.33);
    const dark=tint(water.deep,.76);
    const bottom=-Math.max(33,water.depth+g.amplitude+9);
    const cover=world.base;
    const far=Math.max(N+Math.abs(x0),R+Math.abs(z0))*h+350;
    cover.quad([-far,bottom,-far],[-far,bottom,far],[far,bottom,far],[far,bottom,-far],dark,M.bed);
    // Keep an extra fringe around the shore. Beyond it no under-water
    // camera can look back into the void under a cliff or hollow keel.
    let bytes=0,triangles=2;
    for(let v=0;v<R-1;v+=side)for(let u=0;u<N-1;u+=side){
      const x=(x0+u)*h,z=(z0+v)*h;
      const w=Math.min(side,N-1-u),d=Math.min(side,R-1-v);
      if(w<1||d<1)continue;
      const nx=Math.ceil(w/stride)+1,nz=Math.ceil(d/stride)+1;
      const tile=new Batch(null,Math.max(32,nx*nz*2));
      tile.visibility={bed:true,selector:{id:t.id+"/floor/"+u+"/"+v,x:x+w*h*.5,z:z+d*h*.5,y:-water.depth*.55,
        size:rim*.8,radius:rim*.78},lod:null};
      const m=new Model(tile),detail=[];
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++) {
        const col=u+Math.min(w,i*stride),row=v+Math.min(d,j*stride);
        const k=row*N+col, wx=(x0+col)*h,wz=(z0+row)*h;
        const skirt=Math.min(col,row,N-1-col,R-1-row)<1;
        const y=skirt?bottom:surface(k);
        const X=col===0||col===N-1?0:surface(k-1)-surface(k+1);
        const Z=row===0||row===R-1?0:surface(k-N)-surface(k+N);
        const f=1/Math.sqrt(X*X+Z*Z+4*h*h);
        const life=.92+.062*Math.cos(wx*.91+wz*.45)+.048*Math.sin(wz*.55-wx);
        const grass=water.growth*Math.max(0,Math.sin(wx*.55+wz*.22)*Math.cos(.18*wz));
        const c=skirt?dark:mix(mix(pale,trough,Math.min(.93,depth[k]/water.depth)),
          mix(rock,0x327646,grass),Math.min(.48,.16*grass+.22*(1-2*h*f)));
        const idx=m.vertex([wx,y,wz],[X*f,2*h*f,Z*f],tint(c,life),M.bed);
        if(i&&j) {
          const cx=u/stride+i-1,cz=v/stride+j-1;
          if(patch?.marked(cx,cz)){
            detail.push([cx,cz]);
            continue;
          }
          tile.face(idx-nx-1,idx-1,idx);
          tile.face(idx-nx-1,idx,idx-nx);
        }
      }
      const start=tile.length;
      for(const [i,j] of detail)patch.refine(m,tile,i,j);
      // The glass insets share their outline with the bed. Both renderers
      // must use the same material for each triangle along this outline.
      if(glazed && detail.length)tile.flatMaterials(start);
      world.parts.push(tile);
      bytes+=tile.count*40+tile.length*4;
      triangles+=tile.length/3;
    }
    // A footing joins displays to the survey, never to the surface.
    // Upper shelves and schools of fish must remain free of false doubles.
    for(const a of t.plan.anchors){
      if(a.layer!=="bed"||a.meshId.startsWith("event/"))continue;
      const display=a.meshId.startsWith("bed/");
      const y=display?a.pose.y-2.95:a.pose.y-2;
      if(y>=-1.6)continue;
      const r=a.footprint.radius;
      const base=cover.at(a.pose.x,0,a.pose.z,a.pose.yaw);
      base.turn([[bottom,.96*r,dark],[y-2.2,r,rock],[y-.16,.86*r,trough],[y,.68*r,pale]],9,M.bed,false);
      triangles+=63;
    }
    world.audit.push({stableId:t.id+"/bottom",meshId:"bathymetry",triangles,bytes});
  }
  return Object.freeze({build});
})();
