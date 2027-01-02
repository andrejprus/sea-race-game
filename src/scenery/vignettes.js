"use strict";

// A performance is authored in metres, relative to a reserved station. All
// tracks share the same five-phase race clock. Nothing in a draw callback
// owns a timer, tests camera position, or writes to the race or its replay.
SeaRace.vignettes=(()=>{
  const kit=SeaRace.sceneryKit;
  const {Batch,Model,pose,stream,M,TAU,tint,mix,curve,exhibitTools}=kit;
  const {clamp,multiply}=SeaRace.math;
  const {sin,cos,PI,atan2,hypot,min,max}=Math;
  const both=[-1,1];
  const C=Object.freeze({
    foam:0xecfdff,spray:0x9fe5eb,surge:0x5bbccc,lapis:0x176896,ice:0xb6e5f4,
    ink:0x172636,navy:0x23435a,glass:0x325974,iron:0x475462,steel:0x95afb6,
    ivory:0xf9eed2,paper:0xfff9ef,slate:0x656773,rock:0x6d665c,bone:0xb8a897,
    terra:0xb45834,cedar:0x673f26,oak:0xa97545,cane:0xe5b562,sand:0xf4d996,
    pine:0x245943,fern:0x598340,lime:0x9bbe45,sage:0x75a689,lagoon:0x1ba9a4,
    amber:0xffa51e,honey:0xffdc58,peach:0xff9967,scarlet:0xdf402e,rust:0x9e4428,
    berry:0xbe3057,rose:0xf57b9e,violet:0x9357a3,cyan:0x50f8fe,mint:0x40f3ad,
  });
  const ease=(p,a=0,b=1)=>{const u=clamp((p-a)/(b-a));return u*u*(3-2*u);};
  const pulse=(p,start,end)=>sin(PI*clamp((p-start)/(end-start)));
  const show=(p,w,start=0,end=.26)=>ease(p,start,end)*w;
  const frames=Object.create(null);

  // The carrier uses a shorter deck run on the broader offshore reaches.
  // Share the instant the wheels leave the bow with the audio envelope.
  const catapultStart=length=>length>1800?-16:-36;
  const catapult=length=>{
    const start=catapultStart(length);
    return 2*(42-start)/(281-2*start);
  };

  // The same actors appear in the collection and in a timed episode. Bind
  // their existing paths to one pass through the animation, in seconds.
  // An isolated asset preview retains the original free-running clock.
  const paths=Object.freeze({
    "ice/collection/ice-calving":[1,8.85,13.55,16],
    "borabora/collection/jumping-dolphins-fish":[2,.32,5.02,5.02],
    "canyon/collection/rockfall":[1,0,4.7,5.01],
    "whaling/collection/whale":[1,20.94,25.64,25.64],
  });
  function clock(entry,t,water) {
    const path=paths[entry.stableId];
    if(!path)return t;
    const a=water?.route?.active?.[path[0]];
    if(!a)return t;
    const [,from,to,end]=path;
    if(a.state==="active")return from+(to-from)*a.ratio;
    if(a.state==="fade")return end+(to-end)*a.weight;
    return a.state==="cooldown"?end:from;
  }

  // The resident schools also respond to passing wakes. The dolphins
  // surface in a side pocket beyond the buoys. If somebody strays across
  // the buoy line, keep the whole school below their hull and its wake.
  const surfacing=p=>ease(p,.016,.378)*(1-ease(p,.546,.926));
  function podClearance(water,t,x,z) {
    let safe=1;
    for(const rider of water?.route?.nearby??[]) {
      const d=(rider.x-x)**2+(rider.z-z)**2;
      if(d<256)safe=min(safe,ease(d,64,256));
    }
    for(const wake of water?.locals??[]) {
      const age=t-wake.t;
      if(!wake.segment||age<0||age>1.3)continue;
      const d=(wake.x-x)**2+(wake.z-z)**2;
      if(d<144)safe=min(safe,1-(1-ease(d,36,144))*(1-ease(age,.3,1.3)));
    }
    return safe;
  }
  function school(entry,water,t=0,x=0,z=0) {
    const shark=entry.stableId==="borabora/collection/sharks";
    const pod=entry.stableId==="borabora/collection/dolphins";
    if(!shark&&!pod&&entry.stableId!=="maldives/collection/jellyfish")return [0,0,0];
    const a=water?.route?.active?.[shark?0:pod?3:1];
    if(!a||a.state!=="active"&&a.state!=="fade")return [0,0,0];
    if(pod) {
      const k=surfacing(a.ratio);
      const clear=k?podClearance(water,t,x,z):1;
      const crest=k?clamp(water?.height?.(x,z,t)??0,-.58,.12):0;
      const height=k*((3.73+crest)*clear-.41*(1-clear));
      return [.32*sin(a.ratio*TAU),height,.26*sin(a.ratio*PI)];
    }
    const f=ease(a.ratio,.023,shark?.49:.84)*a.weight;
    return shark?[.17*f,-1.03*f,-.11*f]:[.86*f,-.14*f,.24*f];
  }

  function scene(id,cue,shape,build) {
    const key=id+"/"+cue;
    if(frames[key]||!SeaRace.venues.get(id)?.events.includes(cue)||typeof build!=="function")
      throw Error("Unknown or duplicate episode "+key);
    const {layer,radius,height,draft,side,station}=shape;
    if(!["air","bed","shore","water"].includes(layer)||!(radius>.1&&radius<=160)||
      !(height>=0&&height<=220&&draft>=0&&draft<=60)||side!=null&&Math.abs(side)!==1||
      station!=null&&!(station>=0&&station<100))throw Error("Invalid episode volume "+key);
    frames[key]=Object.freeze({shape:Object.freeze(shape),build});
  }
  function seal() {
    for(const {id,events} of Object.values(SeaRace.venues.all))for(const cue of events)
      if(!frames[id+"/"+cue])throw Error("Missing episode "+id+"/"+cue);
    Object.freeze(frames);
    Object.freeze(kit.vignettes);
  }
  function recipeFor(t,e) {
    const key=t.id+"/"+e.visualCue,recipe=frames[key];
    if(!recipe)throw Error("Unknown episode "+key);
    return recipe;
  }
  const site=(layer,radius,height,draft,options)=>({layer,radius,height,draft,...options});
  const shore=(r,h,options)=>site("shore",r,h,4,options);
  const sea=(r,h,options)=>site("water",r,h,5,options);
  const sky=(r,h,options)=>site("air",r,h,0,options);
  const bed=(r,depth,options)=>site("bed",r,0,depth,options);
  const hero=(id,options)=>{
    const {height,radius,draft,waterSite}=SeaRace.monuments.specs[id];
    return site(waterSite?"water":"shore",radius,height,draft,{attach:"H01",...options});
  };
  function companion(id,name,options) {
    const e=SeaRace.exhibits.forTrack(id).find(o=>o.canonicalAssetId===name);
    if(!e)throw Error(id+" needs "+name);
    return site(e.layer,e.radius,e.height,e.draft,{attach:"collection/"+name,side:e.side,station:e.p*100,...options});
  }

  // Select an enfilade along both incoming tangents. The still level and
  // directions are canonical here, even when compiling a reverse sprint.
  // This predicts clearance on screen without instantiating the camera.
  function exposure(t,point,nose,s,sign,aim,radius) {
    const d=t.length;
    const p=t.canonical(s);
    const plane=o=>{
      const dx=point.x-o.x,dz=point.z-o.z;
      const ahead=sign*(dx*o.fx+dz*o.fz)+9;
      if(ahead<7)return 0;
      const side=Math.abs(dz*o.fx-dx*o.fz);
      // Conservative landscape lens and 11 degree downward pitch.
      const horiz=clamp((1.06*ahead-side+.23*radius)/(.36*ahead));
      const vert=clamp((.41*ahead-aim+4.6+.21*radius)/(.18*ahead));
      const dist=Math.sqrt(dx*dx+dz*dz);
      const scale=clamp((235+1.6*radius-dist)/136,.06,1);
      return horiz*vert*scale;
    };
    const main=plane(p);
    const f=(s-nose)/(d*(t.venue.merge-t.venue.split)*.01);
    if(f<0||f>1)return main;
    const table=t.branchTable;
    const side=plane(table[Math.round(f*(table.length-1))]);
    return .58*main+.24*side+.18*min(main,side);
  }
  // A 2.4 s rolling window at 30 m/s lets the warning and the moving
  // silhouette enter the same view. Protect riders approaching a rear
  // gate on a short sprint from having the signal before the countdown.
  function windowAt(t,point,canonical,sign,radius,aim,limit,extended=false) {
    const nose=t.venue.split*t.length*.01;
    let best=-Infinity,lead=min(limit,124),sum=0;
    const scores=[];
    const steps=extended?Math.floor(limit/6):49;
    for(let i=0;i<=steps;i++) {
      const distance=6*i;
      const v=exposure(t,point,nose,canonical-sign*distance,sign,aim,radius);
      scores.push(v);
      sum+=v;
      if(i<12)continue;
      if(i>12)sum-=scores[i-13];
      if(distance>limit)break;
      const score=sum/13+.16*scores[i-8]+.08*scores[i-5]-.00029*distance;
      if(score>best) {best=score;lead=distance;}
    }
    return {score:best,lead};
  }
  function bank(t,e,s,site) {
    const d=t.venue,L=t.length;
    const directions=s.side?[s.side]:[-d.side,d.side];
    const stations=s.station!=null?[s.station]:
      [e.station,e.station+2.35,e.station-2.35,e.station+4.1,e.station-4.1];
    const aim=s.aim??s.height*.39;
    let best=-Infinity;
    for(const station of stations) {
      if(station<=12||station>=91)continue;
      const f=(station-d.split)/(d.merge-d.split);
      const along=L*station*.01;
      for(const side of directions) {
        let edge=t.waterWidth;
        if(side===d.side&&f>=0&&f<=1)
          edge=max(edge,Math.abs(t.branchTable[Math.round(f*(t.branchTable.length-1))].offset)+39);
        const point=t.canonical(along,side*(edge+s.radius+6));
        const fwd=windowAt(t,point,along,1,s.radius,aim,along-52).score;
        const rev=windowAt(t,point,along,-1,s.radius,aim,L-along-52).score;
        const score=.35*(fwd+rev)+min(fwd,rev)-.056*Math.abs(station-e.station);
        if(score>best) {best=score;site.side=side;site.station=station;}
      }
    }
    return site;
  }
  function spec(t,e) {
    const item=recipeFor(t,e);
    const s=item.shape.layout?{...item.shape,...item.shape.layout(t)}:item.shape,H=s.attach==="H01";
    const site={...s,side:s.side??(H?t.venue.side:-t.venue.side),
      station:s.station??(H?t.plan.stations.hero:e.station)};
    if(s.attach||s.layer==="bed"||s.layer==="air")return site;
    return bank(t,e,s,site);
  }
  function trigger(t,e,a) {
    const s=recipeFor(t,e).shape;
    const advance=typeof s.lead==="function"?s.lead(t):s.lead;
    const lead=advance??windowAt(t,a.pose,a.p*t.length*.01,t.sign,a.footprint.radius,
      s.aim??((a.heightRange[1]-a.pose.y)*.39),a.progress-52,s.attach==="H01").lead;
    // On a circuit the start and finish share the same water. A landmark
    // across the start line can face the last straight even when its own
    // bank curves out of sight on a shorter version of the course.
    const finish=typeof s.finish==="function"?s.finish(t):s.finish;
    const pass=finish?t.finishDistance:a.progress;
    return clamp(pass-lead,52,t.finishDistance-22);
  }

  // A single path in station space also drives the moving sound image,
  // including when no scene has been built yet or the renderer is culled.
  function placement(t,o) {
    const side=o.side,sign=t.sign,origin=o.pose,c=cos(origin.yaw),s=sin(origin.yaw);
    // Sample an offset path by physical distance, expressed back in the
    // same local frame used by both the meshes and the spatial audio.
    const along=(distance,lane)=>{
      const d=o.p*.01*t.length+distance*sign;
      const point=t.canonical(d,side*lane),x=point.x-origin.x,z=point.z-origin.z;
      return [c*x-s*z,t.stillLevel(t.toRace(d))-origin.y,s*x+c*z,
        point.yaw-origin.yaw+(sign<0?PI:0)];
    };
    // Rebase a flight from a moving or fixed platform into its own swept
    // volume. This keeps both the runway and the approach in station space.
    const relative=(pose,x,y,z,yaw)=>{
      const d=pose.yaw-origin.yaw;
      const dx=pose.x-origin.x,dz=pose.z-origin.z;
      return [c*dx-s*dz+cos(d)*x+sin(d)*z,pose.y-origin.y+y,
        s*dx+c*dz-sin(d)*x+cos(d)*z,d+yaw];
    };
    const mount=(id,x,y,z,yaw=0)=>relative(t.plan.anchors.find(v=>v.stableId===t.id+"/"+id).pose,x,y,z,yaw);
    const portal=(last=false,y=0)=>{
      const {rows,spans}=t.plan.runtime.passage;
      const row=rows[spans.at(last?-1:0)];
      const [x,h,z,a]=relative(row,0,y,0,last?0:PI);
      return [x,h,z,a,row.sill];
    };
    return {side,sign,forward:-sign*side,width:t.waterWidth,lane:t.width*.47,length:t.length,along,mount,portal};
  }
  function point(t,e,a,p,w=1) {
    const path=recipeFor(t,e).shape.path;
    if(!path)return a.pose;
    const context=placement(t,a);
    if(paths[e.attachedTo]) {
      const support=t.plan.anchors.find(o=>o.stableId===e.attachedTo);
      context.phase=stream(support.seed)(0,TAU);
    }
    const {x,y,z,yaw}=a.pose,[u,v,q]=path(p,w,false,context);
    return {x:x+cos(yaw)*u+sin(yaw)*q,y:y+v,z:z-sin(yaw)*u+cos(yaw)*q};
  }

  // Local coordinates face +Z toward the waterway, Y=0 at the still level.
  // Solid parts take [x,y,z,yaw,pitch,roll]. Plumes, bending cables and
  // fluid sheets optionally add a uniform scale or three axis scales.
  // A jet may deflect in X as it advances along Z while gravity acts
  // along Y. This keeps the fall parabola vertical as the jets converge.
  function sample({slot,returnTime},fn) {
    return (t,water)=>{
      const route=water?.route,a=route?.active?.[slot];
      let p=a?.state==="active"?a.ratio:a?.state==="fade"||a?.state==="cooldown"?1:0;
      // Reversible mechanisms and vessels can travel home between laps.
      // Their signals and spray remain off. Use the recorded transition
      // tick so a seek before the second warning finds the same pose.
      let returning=0;
      if(returnTime&&a?.state==="cooldown") {
        const elapsed=(route.tick-a.at)/120;
        if(elapsed>.75){
          returning=ease(elapsed,.75,.75+returnTime);
          p=1-returning;
        }
      }
      return fn(p,a?.weight??0,!!route?.reduced,t,water,returning);
    };
  }
  function transform(m,sampler) {
    const {x,y,z,c,s,yaw}=m,parent=m.batch.motion;
    return (time,water)=>{
      const [u,v,w,a=0,b=0,d=0,k=1,h=k,l=k,deflection=0]=sampler(time,water);
      const local=pose(x+c*u+s*w,y+v,z-s*u+c*w,yaw+a,b,d);
      if(deflection)for(let i=0;i<3;i++)local[8+i]+=deflection*local[i];
      if(k!==1||h!==1||l!==1) {
        for(let i=0;i<3;i++) {
          local[i]*=max(.0001,k);
          local[4+i]*=max(.0001,h);
          local[8+i]*=max(.0001,l);
        }
      }
      return parent?multiply(parent(time,water),local):local;
    };
  }

  class Frame extends Model {
    constructor(b,x,y,z,yaw,ctx) {
      super(b,x,y,z,yaw);
      this.ctx=ctx;
      this.lod=ctx.lod;
      this.near=!ctx.lod;
      this.mid=ctx.lod!==2;
    }
    at(x,y,z,yaw=0) {return new Frame(this.batch,...this.point(x,y,z),this.yaw+yaw,this.ctx);}
    n(near,mid,far) {return this.near?near:this.mid?mid:far;}
    rng(salt) {return stream(this.ctx.seed^Math.imul(salt,0x9e3779b1));}
    // Inverse local yaw. Use the actual medium's smoothed wind (including
    // a replay's recorded forcing) and bound excursions by available space.
    wind(water,reach,fallback=1,time=0) {
      if(!Number.isFinite(water?.windX)||!Number.isFinite(water?.windZ))return [reach*fallback,0];
      const {windX:x,windZ:z}=water;
      const gain=reach/max(7,hypot(x,z));
      const parent=this.batch.motion?.(time,water);
      const localX=parent?parent[0]*x+parent[2]*z:x,localZ=parent?parent[8]*x+parent[10]*z:z;
      return [gain*(this.c*localX-this.s*localZ),gain*(this.s*localX+this.c*localZ)];
    }
    act(fn=this.ctx.path) {
      const {world,slot}=this.ctx;
      const b=new Batch(transform(this,sample(this.ctx,fn)),128);
      b.motion.episode=slot+1;
      world.parts.push(b);
      return new Frame(b,0,0,0,0,this.ctx);
    }
    // The four pressure samples belong to the existing vessel solver. Its
    // output already contains the venue level, so remove that datum once.
    craft(length,beam,draft,fn=this.ctx.path) {
      const {world,slot}=this.ctx;
      const {batch}=world.move(this.at(0,-this.y,0),sample(this.ctx,fn),{length,beam,draft});
      batch.motion.episode=slot+1;
      return new Frame(batch,0,0,0,0,this.ctx);
    }
    // Single-probe surface following for bubbles and crests. Limit excursions
    // outside the navigable water to the local shoreline strip.
    float(fn=this.ctx.path,gain=null) {
      const {x,y,z,c,s}=this;
      return this.act((p,w,r,t,water)=>{
        const v=fn(p,w,r,t,water);
        const k=gain?gain(p,w):1;
        if(k&&water?.height)v[1]+=k*clamp(water.height(x+c*v[0]+s*v[2],z-s*v[0]+c*v[2],t)-y,-1.7,1.7);
        return v;
      });
    }
    post(x,z,base,top,r,color,mat=M.metal,tip=r,sides=this.n(8,6,4)) {
      this.turn([[base,r,color,x,z],[top,tip,color,x,z]],sides,mat);
    }
    line(a,b,r,color,mat=M.metal,tip=r) {
      this.rod(a,b,r,tip,color,mat,this.n(6,4,3),true);
    }
    tube(path,r,color,mat=M.metal) {
      for(let j=1;j<path.length;j++)this.line(path[j-1],path[j],r,color,mat);
    }
    ring(x,y,z,rx,ry,r,color,mat=M.metal,flat=false) {
      curve(this,this.n(20,13,9),u=>flat?[x+rx*cos(u*TAU),y,z+ry*sin(u*TAU)]:
        [x+rx*cos(u*TAU),y+ry*sin(u*TAU),z],r,r,color,mat,this.n(5,4,3));
    }
    orb(x,y,z,rx,ry,rz,color,mat=M.paint,n=this.n(10,7,5)) {
      const rows=[], count=max(this.n(6,4,3),Math.ceil(.4*n));
      for(let j=0;j<=count;j++) {
        const a=PI*(j/count-.5);
        rows.push([y+ry*sin(a),rx*max(.034,cos(a)),color,x,z,rz/rx]);
      }
      this.turn(rows,n,mat);
    }
    // A compact, tapered splash droplet, also used for distant particles.
    fleck(x,y,z,r,h,color,mat=M.falls) {
      const a=[x-r,y,z],b=[x+.66*r,y,z-r],c=[x+.75*r,y,z+.9*r];
      const high=[x,y+h*.63,z],low=[x,y-h*.37,z];
      this.tri(a,b,low,color,mat); this.tri(c,a,low,color,mat);
      this.tri(b,c,low,color,mat); this.tri(b,a,high,color,mat);
      this.tri(a,c,high,color,mat); this.tri(c,b,high,color,mat);
    }
    rock(x,y,z,rx,h,rz,color,mat=M.rock) {
      this.turn([[y,rx*.83,tint(color,.63),x,z,rz/rx],
        [y+h*.35,rx,tint(color,.87),x-rx*.05,z+.05*rz,rz/rx],
        [y+h*.84,rx*.8,color,x+.14*rx,z,rz/rx],
        [y+h,rx*.43,tint(color,1.13),x+.065*rx,z-.09*rz,rz/rx]],this.n(8,6,5),mat,false);
    }
    person(color,options) {exhibitTools.person(this,this.lod,color,options);}
    fish(size,color,kind) {exhibitTools.fish(this,size,color,this.lod,kind);}
    hull(length,beam,freeboard,draft,color,pointed=true) {
      return exhibitTools.hull(this,this.lod,length,beam,freeboard,draft,color,pointed);
    }
    cabin(w,h,d,color,glass) {return exhibitTools.cabin(this,this.lod,w,h,d,color,glass);}
    mast(h,color) {exhibitTools.mast(this,this.lod,h,color);}
    cargo(color,length) {exhibitTools.cargo(this,color,this.lod,length);}
    car(color,type) {exhibitTools.car(this,this.lod,color,type);}
    chute(color) {exhibitTools.chute(this,this.lod,color);}
    rig(a,other,b,r=.062,color=C.cane) {
      exhibitTools.rig(this.ctx.world,this,a,other,b,r,color);
    }
    wake(length,beam,start=0,end=1) {
      const ribbon=this.act((p,w)=>{
        const k=w*pulse(p,start,end);
        return [0,0,-.45*length*(1-k),0,0,0,k,k,k];
      });
      exhibitTools.wakeRibbon(ribbon,length,beam,this.lod);
    }
  }

  // A crest propagates laterally after the initial ballistic crown collapses.
  // Each whole ring shares one matrix even at the closest LOD.
  function splash(m,start,radius,height,end=.98,track=null) {
    const crown=m.float((p,w,r,t)=>{
      const q=clamp((p-start)/(end-start)), wet=show(p,w,start,start+.045);
      const h=4*q*(1-q)*wet;
      const source=track?.(p,t);
      return [source?.[0]??0,-.17,source?.[1]??0,.2*q,0,0,(.23+.72*q)*wet,h*(r?.54:1),(.23+.72*q)*wet];
    });
    const q=m.rng(1604),n=m.n(24,16,10);
    for(let i=0;i<n;i++) {
      const a=TAU*(i+q(-.16,.16))/n,k=q(.42,.94), tip=q(.42,.88);
      const f=crown.at(0,0,0,a);
      const width=radius*PI/n*q(.3,.72),y=height*k;
      const foot=q(.06,.24)*radius;
      f.quad([-width,0,foot],[width,0,foot],[width*.52,y*.56,tip*.62*radius],
        [-width*.37,y*.63,tip*.63*radius],i%3?C.spray:C.foam,M.spray);
      f.tri([-width*.34,y*.61,tip*.62*radius],[width*.49,y*.51,tip*.61*radius],
        [width*.46,y,tip*radius],C.foam,M.spray);
      for(let j=0;j<m.n(4,2,1);j++) {
        const d=q(.53,1.04);
        f.fleck(width*q(-.8,.89),y*d+height*.056,tip*radius*d,q(.009,.036)*radius,
          q(.053,.21)*height,i%2?C.spray:C.foam,M.falls);
      }
    }
    const ripple=m.float((p,w,r,t)=>{
      const u=clamp((p-start)/(end-start));
      const size=(.19+.81*u)*ease(u,0,.09)*(1-ease(u,.97,1));
      const source=track?.(p,t);
      return [source?.[0]??0,.068-.55*ease(u,.73,1),source?.[1]??0,-u*.02,0,0,size,w*(1-u*u),size];
    });
    const point=(i,r,h)=>[r*radius*cos(i),h,r*radius*sin(i)];
    for(let i=0;i<n;i++) {
      const a=TAU*i/n,b=TAU*(i+q(.6,1.31))/n;
      const r=q(.72,.93),z=r+q(.02,.068),top=q(.032,.19);
      ripple.quad(point(a,r-.08,0),point(b,r-.04,-.11),point(b,z,.03),point(a,z,top),
        i%4?C.spray:C.surge,M.spray);
      ripple.tri(point(a,z,top),point(b,z,.03),point(a,z+.06,-.2),C.spray,M.falls);
      if(m.mid)ripple.fleck(...point(b,z-.15,top),radius*q(.009,.029),q(.09,.18),C.foam);
    }
  }

  // Each eddy is a tapered, twisted volume. Overlapping the issuing ends
  // connects distant puffs and avoids a stack of disconnected spheres.
  function plume(m,h,r,color,start=0,wind=1,mat=M.veil) {
    for(let i=0;i<m.n(4,3,2);i++) {
      const g=m.act((p,w,reduced,t,water)=>{
        const u=(p-start)*1.46-i*.235,q=u-Math.floor(u);
        const k=show(p,w,start,start+.14)*sin(PI*q)**.48;
        const [x,z]=m.wind(water,Math.abs(wind)*q*q*h*.24,Math.sign(wind),t);
        return [x,h*.74*q,z,q*(reduced?.32:1.84)+i,0,0,k*(.61+.56*q),k,k*(.61+.56*q)];
      });
      const n=m.n(15,9,6),layers=m.n(7,5,3);
      const edge=(j,k)=>{
        const a=TAU*j/n,b=k/layers;
        const v=sin(PI*b),u=a+.71*b;
        const d=r*(.084+v*(.69+.126*sin(4*a+i-b*6.28)+.094*cos(3*u)));
        return [d*cos(u)+r*.17*sin(5*b),h*(.62*b-.294+.043*cos(3*a)*v),d*sin(u)];
      };
      for(let j=0;j<n;j++)for(let k=0;k<layers;k++) {
        const c=tint(color,.76+.19*(k/layers)+.097*cos(i*.72+j)**2);
        g.quad(edge(j,k),edge(j+1,k),edge(j+1,k+1),edge(j,k+1),c,mat);
      }
    }
  }
  // A pressurised stream follows a parabola. The destination is relative
  // to the nozzle. Growing along all axes keeps the issuing end fixed.
  function jet(m,x,y,z,peak,radius,start=0,color=C.spray) {
    const stream=m.act((p,w)=>{
      const q=show(p,w,start,start+.24);
      return [0,0,0,0,0,0,q];
    });
    const point=u=>[x*u,y*u+4*peak*u*(1-u),z*u];
    curve(stream,m.n(13,9,5),point,radius,radius*.61,color,M.falls,m.n(7,5,4));
    const runs=m.n(3,2,1);
    for(let i=0;i<runs;i++) {
      const angle=TAU*(i+.11)/runs;
      const d=radius*(.82+.13*cos(i*4.1));
      const ribbon=stream.at(cos(angle)*d,.31*d,sin(angle)*d);
      curve(ribbon,m.n(10,6,4),point,radius*.28,radius*.071,C.foam,M.falls,3);
    }
    if(m.mid)for(let k=0;k<8;k++) {
      const v=.51+.056*k,[u,h,d]=point(v);
      const a=radius*(1.18+.26*sin(k));
      stream.fleck(u+a*cos(k*1.72),h+a*.84,d+a*sin(k*1.72),a*.19,a*.59,C.foam);
    }
  }
  function build(world,group) {
    const t=world.track;
    for(const [slot,e] of t.plan.events.entries()) {
      const recipe=recipeFor(t,e);
      const o=world.stations.get(t.id+"/"+e.id);
      if(!o||o.meshId!=="event/"+e.visualCue)throw Error("Missing episode reservation "+t.id+"/"+e.id);
      group(world,o,(m,lod)=>{
        const origin=world.stations.get(e.attachedTo)??o;
        const ctx={...placement(t,o),slot,lod,seed:o.seed,phase:stream(origin.seed)(0,TAU),
          returnTime:recipe.shape.returnTime,world};
        if(recipe.shape.path)ctx.path=(p,w,r,t,water,returning)=>recipe.shape.path(p,w,r,ctx,returning);
        const root=new Frame(m.batch,m.x,m.y,m.z,m.yaw,ctx);
        const start=world.parts.length;
        recipe.build(root);
        ctx.world=null;
        if(world.parts.length===start)throw Error("Static episode "+o.stableId);
      });
    }
  }

  kit.vignettes={scene,seal,shore,sea,sky,bed,hero,companion,M,TAU,C,PI,sin,cos,min,max,
    atan2,hypot,ease,clamp,tint,mix,both,pulse,show,curve,splash,plume,jet,catapultStart,surfacing};
  return Object.freeze({spec,trigger,build,clock,school,point,catapult});
})();
