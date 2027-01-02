(() => {
  "use strict";

  // Local metres, still water at y=0. +Z points into the channel. The bed
  // has its own datum at the highest point allowed beneath a racing hull.
  const kit = SeaRace.sceneryKit;
  const { Model, Batch, M, TAU, pose, stream, tint, mix } = kit;
  const { sin, cos, hypot } = Math;
  const both = [-1, 1];
  const C = Object.freeze({
    cream:0xffe6b4, bone:0xf5ebd7, white:0xf1fbff, sand:0xf1d497, stone:0x938574, trail:0xbaa782,
    cyan:0x65fff2, gold:0xffb335, orange:0xfe6325, red:0xca3629, pink:0xff6194,
    blue:0x2174bd, teal:0x1d9a95, navy:0x172b42, black:0x16202a, glass:0x296580,
    timber:0x76402b, wood:0xaa6741, oak:0xc38d52, straw:0xd9a751, leaf:0x3c8d41,
    moss:0x6a8638, pine:0x1a5d44, iron:0x3c4b56, steel:0x7d919b, rust:0x9d462d,
    concrete:0xaca89d, basalt:0x40343c, ice:0x94d9ff, snow:0xe5f8ff, lamp:0xffca69,
  });
  const layouts = Object.create(null);

  // The key beside each builder is checked against the actual venue card.
  // C03 is a deliberately smaller echo, never a scaled copy of A's cluster.
  function record(id, reef, sections) {
    const venue = SeaRace.venues.get(id);
    if (!venue || layouts[id] || Object.keys(sections).length !== 5) throw Error("Backdrop layout " + id);
    for (const key of [...venue.props, "echo"])
      if (typeof sections[key] !== "function") throw Error("Backdrop " + id + "/" + key);
    if (reef.length !== 4 || !reef.every(Number.isFinite)) throw Error("Reef pair " + id);
    // A card can itself ask for a reef at a side station (Okinawa).
    // Keep the paired return outcrops separate from prop keys.
    layouts[id] = Object.freeze({pair:Object.freeze(reef), sections:Object.freeze(sections)});
  }

  function combine(a, b, out) {
    for (let col = 0; col <= 12; col += 4) {
      for (let row = 0; row < 3; row++)
        out[col+row] = a[row]*b[col] + a[row+4]*b[col+1] + a[row+8]*b[col+2] + (col === 12 ? a[row+12] : 0);
    }
    out[15] = 1;
    return out;
  }

  // Capture numbers and the parent callback, never a model or a World.
  // A fan attached to a boat inherits the same heave and pitch as its hull.
  function transform({x,y,z,c,s,yaw,batch:{motion}}, sample) {
    const out = motion && new Float32Array(16);
    return (t, water) => {
      const [u,v,w,a=0,pitch=0,roll=0] = sample(t,water);
      const local = pose(x+c*u+s*w, y+v, z-s*u+c*w, yaw+a, pitch, roll);
      return motion ? combine(motion(t,water),local,out) : local;
    };
  }

  // Mean waterplane and trim at four corners. Draft controls the delay.
  // Small mooring excursions consume the horizontal slack of the lines.
  function floating({x,y,z,yaw,c,s}, length, beam, draft, drive) {
    const side = .34*beam, arm = .31*length, lag = Math.sqrt(draft/9.81);
    const rest = [0,0,0], phase = (x*.13 + z*.59) % TAU;
    return (t, water) => {
      const [u,w,a] = drive ? drive(t) : rest;
      const X = x+c*u+s*w, Z = z-s*u+c*w;
      const C = cos(yaw+a), S = sin(yaw+a);
      let rise = 0, pitch = 0, roll = 0;
      if (water?.height) {
        for (const i of both) for (const j of both) {
          const px = X+C*i*side+S*j*arm, pz = Z-S*i*side+C*j*arm;
          const h = water.height(px,pz,t-lag*.6)*.68 + water.height(px,pz,t-lag*2)*.32 - y;
          rise += h*.25;
          pitch -= j*h*.25/arm;
          roll += i*h*.25/side;
        }
      } else {
        rise = .07*sin(1.33*t+phase);
        roll = .015*cos(.97*t+phase);
      }
      return [u, 1.4*Math.tanh(rise/1.4), w, a, .115*Math.tanh(pitch/.115), .13*Math.tanh(roll/.13)];
    };
  }

  function endpoint(m, p) {
    const [x,y,z] = m.point(...p);
    const motion = m.batch.motion;
    if (!motion) return () => [x,y,z];
    return (t,water) => {
      const a = motion(t,water);
      return [a[0]*x+a[4]*y+a[8]*z+a[12], a[1]*x+a[5]*y+a[9]*z+a[13], a[2]*x+a[6]*y+a[10]*z+a[14]];
    };
  }

  // Local frames preserve the detail level, seed and batch association
  // through nested building, rigging and foliage operations.
  class Frame extends Model {
    constructor(ctx, batch, x, y, z, yaw) {
      super(batch,x,y,z,yaw);
      this.ctx = ctx;
    }
    get near() { return this.ctx.lod === 0; }
    get mid() { return this.ctx.lod < 2; }
    get lod() { return this.ctx.lod; }
    get site() { return this.ctx.site; }
    get q() { return this.ctx.q; }
    n(near,mid,far) { return this.near ? near : this.mid ? mid : far; }
    at(x,y,z,yaw=0) { return new Frame(this.ctx,this.batch,...this.point(x,y,z),this.yaw+yaw); }
    moving(sample) {
      const b = new Batch(transform(this,sample));
      this.ctx.parts.push(b);
      return new Frame(this.ctx,b,0,0,0,0);
    }
    float(length,beam,draft=.5,drive) {
      return this.moving(floating(this,length,beam,draft,drive));
    }

    // A moving cleat and stationary bollard cannot share a rigid transform.
    tie(a,other,b,r=.04,color=C.bone) {
      if (!this.near) return;
      const p = endpoint(this,a), q = endpoint(other,b);
      const batch = new Batch((t,water) => {
        const [x,y,z] = p(t,water), end = q(t,water);
        const dx = end[0]-x, dy = end[1]-y, dz = end[2]-z;
        const m = pose(x,y,z,Math.atan2(dx,dz),-Math.atan2(dy,hypot(dx,dz)));
        m[8]=dx; m[9]=dy; m[10]=dz;
        return m;
      },16);
      this.ctx.parts.push(batch);
      new Model(batch).rod([0,0,0],[0,0,1],r,r,color,M.fabric,4);
    }

    // Bake a fixed pitch and list around the current origin. Wrecks and
    // tilted signs cost no dynamic draw and keep their original normals.
    lean(pitch,roll,build) {
      const first = this.batch.count, a = pose(0,0,0,this.yaw,pitch,roll);
      build(this);
      const v = this.batch.verts;
      for (let i=first*10; i<this.batch.count*10; i+=10) for (const k of [0,3]) {
        const X=k?0:this.x,Y=k?0:this.y,Z=k?0:this.z;
        const dx=v[i+k]-X,y=v[i+k+1]-Y,dz=v[i+k+2]-Z;
        const x=dx*this.c-dz*this.s, z=dz*this.c+dx*this.s;
        v[i+k]   = X+x*a[0]+y*a[4]+z*a[8];
        v[i+k+1] = Y+x*a[1]+y*a[5]+z*a[9];
        v[i+k+2] = Z+x*a[2]+y*a[6]+z*a[10];
      }
    }

    post(x,z,y0,y1,r,color=C.iron,mat=M.metal,end=r) {
      this.rod([x,y0,z],[x,y1,z],r,end,color,mat,this.n(8,6,4),true);
    }
    line(points,r,color=C.iron,mat=M.metal,sides=4) {
      for (let i=1;i<points.length;i++) this.rod(points[i-1],points[i],r,r,color,mat,sides);
    }
    // A detail under a handspan does not need a latitude grid. Reuse
    // equatorial vertices and analytic normals for beads, eyes and bubbles.
    bead(x,y,z,rx,ry,rz,color,mat=M.paint) {
      const n=this.n(6,5,4);
      const top=this.vertex([x,y+ry,z],[0,1,0],color,mat);
      const base=this.vertex([x,y-ry,z],[0,-1,0],color,mat);
      for (let i=0;i<n;i++) {
        const a=i*TAU/n,u=cos(a),v=sin(a),k=1/hypot(u/rx,v/rz);
        const j=this.vertex([x+rx*u,y,z+rz*v],[u*k/rx,0,v*k/rz],color,mat);
        const next=i===n-1?base+1:j+1;
        this.batch.face(j,top,next);
        this.batch.face(next,base,j);
      }
    }
    oval(x,y,z,rx,ry,rz,color,mat=M.paint) {
      const size=Math.max(rx,ry,rz);
      if (size<this.n(.285,.55,1.35)) return this.bead(x,y,z,rx,ry,rz,color,mat);
      const n = this.n(8,6,4);
      const rows = this.near ? [[-.98,.18],[-.65,.78],[0,1],[.65,.78],[.98,.18]] :
        this.mid ? [[-.96,.22],[-.28,.97],[.48,.88],[.96,.22]] : [[-.93,.22],[0,1],[.93,.22]];
      const ring = rows.map(([v,r]) => Array.from({length:n}, (_,i) => [
        x+rx*r*cos(TAU*i/n),y+ry*v,z+rz*r*sin(TAU*i/n),color,
      ]));
      this.skin(ring,mat);
      this.cap(ring[0],[x,y-ry,z,color],mat,true);
      this.cap(ring.at(-1),[x,y+ry,z,color],mat);
    }
    // A true hollow ring, in the XY plane by default. Flat rings lie on XZ.
    ring(rx,ry,r,color,mat=M.metal,flat=false) {
      const n=this.n(14,9,6), sides=this.n(5,4,3);
      const circles=Array.from({length:n+1},(_,i)=>{
        const a=i*TAU/n;
        return Array.from({length:sides},(_,j)=>{
          const b=j*TAU/sides,x=(rx+r*cos(b))*cos(a),y=(ry+r*cos(b))*sin(a),z=r*sin(b);
          return flat?[x,-z,y,color]:[x,y,z,color];
        });
      });
      this.skin(circles,mat);
    }
    disc(r,depth,color,mat=M.paint) {
      const n=this.n(16,10,7);
      this.rod([0,0,0],[0,0,depth],r,r,color,mat,n,true);
    }
    flag(scale,color,split=C.white) {
      const l=1.96*scale;
      this.quad([0,0,0],[l*.62,-.09*l,.09*l],[l*.62,.34*l,.09*l],[0,.46*l,0],color,M.flag);
      this.tri([l*.62,-.09*l,.09*l],[l,.04*l,-.02*l],[l*.62,.34*l,.09*l],split,M.flag);
    }
    panel(x,y,z,w,h,color,mat=M.paint) {
      this.quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],color,mat);
    }
    face(w,h,n,rows,color=C.glass,trim=C.cream) {
      for (let j=0;j<rows;j++) {
        const y=(j+.52)*h/rows, pane=h*.59/rows;
        this.panel(0,y,.024,w*.91,pane,color,M.glass);
        if (!this.mid) continue;
        this.box(0,y-pane*.51,.056,w*.95,.075,.16,trim,M.paint);
        for (let i=1;i<n;i++) this.panel(w*.91*(i/n-.5),y,.042,.12,pane,trim);
        if (this.near) this.panel(0,y+.25*pane,.048,.91*w,.045,trim);
      }
    }
    rail(w,h,posts,c=C.bone) {
      this.box(0,h,0,w,.085,.085,c,M.metal);
      if (this.near) this.box(0,h*.53,0,w,.046,.048,c,M.metal);
      for (let i=0;i<=(this.mid?posts:1);i++)
        this.box((i/(this.mid?posts:1)-.5)*w,h*.5,0,.074,h,.074,c,M.metal);
    }
    // Rock and sand shelves have bounded elliptical footprints. The top
    // ring is level to support figures and buildings without visible gaps.
    bank(rx,rz,h=1.05,color=C.sand,mat=M.sand) {
      const n=this.n(16,12,8),depth=rz/rx;
      const low=tint(color,.55), rim=tint(color,.84);
      const rings=[[-.95,rx*.97,low,0,0,depth],[.14,rx,rim,0,0,depth]];
      if (this.mid) rings.push([h*.73,rx*.93,color,0,0,depth]);
      rings.push([h,rx*.83,color,0,0,depth]);
      this.turn(rings,n,mat,mat===M.sand);
      if (this.near && !this.batch.motion) this.ctx.shores.push({x:this.x,z:this.z,r:Math.min(rx,rz)*.78});
      return this.at(0,h,0);
    }
    rock(rx,rz,h,color=C.stone,mat=M.rock,lean=.16) {
      const d=rz/rx, base=tint(color,.63);
      const rows=[[-Math.min(.88,.32*h),rx*.85,base,0,0,d],[.16*h,rx,base,0,0,d]];
      if (this.mid) rows.push([.63*h,.86*rx,color,lean*rx,.07*rz,d]);
      if (this.near) rows.push([.89*h,.74*rx,tint(color,1.08),lean*1.27*rx,.085*rz,d]);
      rows.push([h,.54*rx,tint(color,1.2),lean*1.48*rx,.12*rz,d]);
      this.turn(rows,this.n(8,6,5),mat,false,true,.2);
    }
    // The survey plinth in bathymetry.js ends 2.95 m beneath D01. Sink
    // structures and sediment a few centimetres into it. These calls use
    // the station datum even after a horizontal shift or rotation.
    footing(top,w,d,color=C.stone,mat=M.rock) {
      this.box(0,(top-2.985)*.5,0,w,top+2.985,d,color,mat);
    }
    silt(y,rx,rz,color=this.site.ground) {
      const n=this.n(16,12,8),c=mix(this.site.ground,color,.82);
      const seam=(color%113)*.18;
      const edge=(height,size,shade)=>Array.from({length:n},(_,i)=>{
        const a=i*TAU/n,w=.965+.019*sin(5*a+seam)+.016*cos(3*a);
        const r=w*size;
        const rise=height>-2.98 ? .04*cos(a*3+seam) : 0;
        return [r*rx*cos(a),height+rise,r*rz*sin(a),tint(c,shade+.062*sin(a*4))];
      });
      const base=edge(-2.985,.62,.43),lip=edge(y,.94,.87);
      const sides=[base];
      if(this.mid)sides.push(edge(y*.39-1.812,1,.67));
      sides.push(lip);
      this.skin(sides,M.bed);
      this.cap(lip,[0,y+.031,0,c],M.bed);
    }
    quay(w,d,h=1.24,color=C.concrete) {
      this.box(0,(h-.91)*.5,0,w,h+.91,d,color,M.rock);
      if (this.mid) {
        this.box(0,h-.12,0,w+.12,.24,d+.12,tint(color,1.17),M.rock);
        for (const x of both) this.post(x*w*.4,d*.44,h,h+.4,.22,C.iron);
      }
      if (this.near) {
        const n=Math.ceil(w/2.5);
        for (let i=1;i<n;i++) this.panel(w*(i/n-.5),h*.43,d*.5+.025,.05,h,tint(color,.62),M.rock);
      }
      return this.at(0,h,0);
    }
    deck(w,d,h=1.6,pairs=3,color=C.wood) {
      this.box(0,h-.16,0,w,.32,d,color,M.wood);
      for (const side of both) {
        const z=side*d*.43;
        this.box(0,h-.45,z,w*.99,.28,.26,C.timber,M.wood);
        for (let i=0;i<pairs;i++) {
          const x=w*.87*(i/(pairs-1)-.5);
          this.post(x,z,-.92,h-.14,.18,C.timber,M.wood);
          if (this.near) this.post(x,z,h-.9,h-.68,.2,C.oak,M.wood);
          if (this.mid && i) this.rod([x,0,z],[x-w*.87/(pairs-1),h-.42,z],.085,.085,C.wood,M.wood,4);
        }
      }
      if (this.near) {
        const n=Math.ceil(w/.46);
        for (let i=1;i<n;i++) {
          const x=w*(i/n-.5);
          this.quad([x-.018,h+.009,-d/2],[x-.018,h+.009,d/2],[x+.018,h+.009,d/2],[x+.018,h+.009,-d/2],C.timber,M.wood);
        }
      }
      return this.at(0,h,0);
    }

    // A peaked roof with a longitudinal ridge, hips and a deep eave.
    roof(w,d,h,color=C.straw,mat=M.wood,hip=.57) {
      const x=w*.5,z=d*.5,e=.21;
      const a=[-x,0,z],b=[x,0,z],c=[x,0,-z],p=[-x,0,-z], f=[0,h,z*hip], g=[0,h,-z*hip];
      this.quad(a,f,g,p,tint(color,.87),mat);
      this.quad(b,c,g,f,color,mat);
      this.tri(a,b,f,tint(color,1.1),mat);
      this.tri(c,p,g,tint(color,.95),mat);
      this.box(0,-e*.5,0,w,e,d,tint(color,.66),mat);
      if (this.mid) this.rod(f,g,.12,.12,tint(color,.7),mat,5,true);
      if (this.near) for (const [q,r] of [[a,f],[b,f],[c,g],[p,g]])
        this.rod(q,r,.065,.09,tint(color,.81),mat,4);
    }

    // Raised bow, narrow transom, contrasting boot stripe, capped deck.
    // The local forward direction of every vessel is +Z.
    hull(length,beam,h,color=C.navy,draft=.62,deck=C.oak) {
      const shape=this.mid?
        [[-.79,-1],[.79,-1],[.99,-.65],[1,.17],[.8,.59],[.34,.9],[.05,1],[-.05,1],[-.34,.9],[-.8,.59],[-1,.17],[-.99,-.65]]:
        [[-.8,-1],[.8,-1],[1,.28],[.1,1],[-.1,1],[-1,.28]];
      const profile=[[-draft,.59,.79,0x552c30]];
      if (this.mid) profile.push([.06,.87,.94,C.rust],[.11,.88,.945,color]);
      profile.push([h*.88,.99,.99,color],[h,1,1,C.bone]);
      const rows=profile.map(([v,w,l,c])=>shape.map(([x,z])=>[
        x*beam*.5*w,v+h*.18*Math.max(v/h,0)*z*z,z*length*.5*l,c,
      ]));
      this.skin(rows,M.paint);
      this.cap(rows[0],[0,-draft,0,tint(color,.44)],M.paint,true);
      const top=rows.at(-1).map(([x,y,z])=>[x,y,z,deck]);
      this.cap(top,[0,h,0,deck],M.wood);
      if (this.near) {
        for (const s of both) {
          this.post(.31*s*beam,-.42*length,h*1.09,h*1.37,.074,C.iron);
          this.box(.31*s*beam,h*1.35,-.42*length,.23,.09,.19,s<0?C.red:0x4af9b4,M.light);
        }
      }
    }

    mast(h,shade=C.bone,signal=C.red) {
      this.post(0,0,0,h,.097,shade,M.metal,.054);
      if (signal) this.at(0,h-.74,0).flag(.74,signal);
      if (this.mid) this.box(0,h*.8,0,1.94,.09,.09,shade,M.metal);
      if (this.near) this.box(0,h+.07,0,.17,.16,.17,C.lamp,M.light);
    }

    palm(h,color=C.leaf,lean=.22) {
      const r=h*.035;
      this.turn([[0,r*1.33,C.timber],[h*.52,r,C.wood,h*.29*lean],[h,r*.65,C.oak,h*lean]],this.n(8,6,5),M.wood,false);
      const crown=this.at(h*lean,h,0);
      for (let i=0,n=this.n(10,8,6);i<n;i++) {
        const f=crown.at(0,0,0,i*TAU/n);
        const a=[0,0,0],p=[0,h*.125,h*.255],b=[0,h*(i%2?-.23:-.05),h*(i%2?.46:.53)];
        const leaf=tint(color,i%2?1:.78);
        for (const s of both) {
          const u=[s*h*.095,h*.06,h*.21];
          f.tri(a,u,p,leaf,M.leaf);
          f.tri(u,b,p,tint(leaf,1.14),M.leaf);
          if (this.near) for (const j of [0,1,2])
            f.tri(u,[h*.11*s,h*(-.09-j*.042),h*(.27+j*.055)],b,leaf,M.leaf);
        }
      }
      if (this.near) for (const side of both) crown.oval(side*.19,-.17,.09,.22,.28,.21,C.gold);
    }
    pine(h,color=C.pine,snow=false) {
      this.post(0,0,0,h*.92,h*.04,C.timber,M.wood,h*.018);
      const count=this.n(5,4,3);
      for (let i=0;i<count;i++) {
        const t=i/(count-1), base=h*(.16+.56*t),r=h*(.26-.137*t),top=Math.min(h,base+h*.39);
        const c=tint(color,.74+.38*t);
        this.turn([[base,r,c],[top,.029,tint(c,1.15)]],this.n(8,6,5),M.leaf,false,true,i*.71);
        if (snow&&this.mid) this.turn([[base+(top-base)*.4,r*.67,C.snow],[top+.04,.033,C.white]],6,M.snow,false);
      }
    }
    tree(h,color=C.leaf,lean=.12) {
      this.post(0,0,0,h*.53,h*.05,C.timber,M.wood,h*.032);
      for (let i=0,n=this.n(5,4,3);i<n;i++) {
        const a=i*TAU/n,x=h*(lean+.2*cos(a)),z=h*.18*sin(a),y=h*(.63+.05*(i%3));
        this.rod([0,h*.41,0],[x,y,z],h*.041,h*.017,C.wood,M.wood,4);
        this.oval(x,y,z,h*.23,h*(.22+.04*(i%3)),h*.22,tint(color,.88+.09*i),M.leaf);
      }
    }
    grass(h,color=C.moss,n=11) {
      const count=this.n(n,Math.ceil(n*.7),Math.ceil(n*.44));
      for (let i=0;i<count;i++) {
        const a=i*2.39,x=h*.27*cos(a),z=h*.32*sin(a);
        const f=this.at(x,0,z,a);
        const c=tint(color,.75+.17*(i%3));
        f.tri([-h*.07,-.12,0],[h*.075,-.12,0],[h*.13,h*(.85+.24*cos(a)),h*.24],c,M.leaf);
        if (this.mid) f.tri([0,-.12,-.05],[0,-.12,.08],[h*.13,h*(.85+.24*cos(a)),h*.24],c,M.leaf);
      }
    }
    fish(l,color=C.gold) {
      this.oval(0,0,0,l*.28,l*.118,l*.079,color);
      this.tri([-l*.18,0,0],[-l*.42,l*.14,-l*.049],[-l*.42,-l*.14,l*.049],tint(color,1.19),M.fabric);
      if (this.mid) {
        this.tri([0,l*.08,0],[-l*.18,l*.2,0],[-l*.14,l*.06,0],color,M.fabric);
        if (this.near) for (const s of both)
          this.box(l*.16,l*.04,s*l*.058,l*.036,l*.034,l*.017,C.black);
      }
    }
    school(n,color=C.gold,scale=1) {
      const movers=this.moving(t=>[.6*sin(.75*t),.047*cos(.97*t),.17*sin(t*.4),.065*sin(t)]);
      for (let i=0;i<this.n(n,Math.ceil(n*.62),Math.ceil(n*.36));i++) {
        const x=3.56*cos(2.4*i), z=2.06*sin(1.37*i);
        movers.at(x,.18*sin(i),z,.22*sin(i)).fish(scale*(.78+.22*cos(i)),i%3?color:tint(color,.81));
      }
    }
  }

  kit.backdrops = { Frame, C, M, both, tint, mix, TAU, stream, record, layouts };
})();

(() => {
  "use strict";
  const {Frame,C,M,both,TAU,tint}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;

  // Small-scale fittings shared by stations that actually meet at the
  // same coast. Dimensions remain in metres even on the last approach.
  Object.assign(Frame.prototype,{
    hut(w,d,h,wall=C.oak,roof=C.straw,hip=.57) {
      this.box(0,h*.5,0,w,h,d,wall,M.wood);
      this.at(0,h+.16,0).roof(w+.86,d+.86,h*.68,roof,M.wood,hip);
      for (const s of both) {
        const f=this.at(0,0,s*d*.5,s<0?PI:0);
        f.panel(-w*.18,h*.37,.022,w*.24,h*.74,C.timber,M.wood);
        f.panel(w*.18,h*.55,.027,w*.24,h*.33,C.glass,M.glass);
        if (this.mid) {
          f.box(w*.18,h*.38,.062,w*.29,.064,.17,C.bone,M.wood);
          f.box(w*.18,h*.55,.053,.064,h*.35,.063,C.cream,M.wood);
          f.at(w*.5,0,-d*.5,PI*.5).face(d,h,2,1,C.glass,C.oak);
        }
        if (this.near) for (const x of both)
          f.post(x*w*.482,.02,0,h,.067,C.timber,M.wood);
      }
    },
    lotus(r,color=C.pink) {
      this.turn([[0,r*.9,C.pine],[.083,r,0x68ab48]],this.n(11,8,6),M.leaf);
      this.post(0,0,.06,r*.41,r*.045,C.pine,M.leaf);
      const n=this.n(10,6,4);
      for (let i=0;i<n;i++) {
        const f=this.at(0,r*.37,0,i*TAU/n);
        const a=[0,0,0], b=[-r*.165,.07*r,.24*r], c=[0,r*(i%2?.46:.34),r*(i%2?.29:.48)], d=[r*.165,r*.07,r*.24];
        f.tri(a,b,c,color,M.leaf);
        f.tri(a,c,d,tint(color,1.32),M.leaf);
      }
      this.post(0,0,r*.36,r*.58,r*.1,C.gold,M.paint);
    },
    car(color=C.red,bus=false) {
      const l=bus?9.26:4.29, w=bus?2.36:1.88;
      this.box(0,.66,0,w,.74,l,color,M.paint);
      this.box(0,bus?1.79:1.226,-.17,w*.9,bus?1.61:.59,l*(bus?.93:.59),C.glass,M.glass);
      this.box(0,bus?2.62:1.54,-.17,w*.92,.122,l*(bus?.94:.6),color,M.paint);
      for (const s of both) {
        const f=this.at(w*.5*s,0,0,s*PI*.5);
        for (const e of both) {
          const z=e*l*.319;
          f.at(z,.328,-.18).disc(.33,.226,C.black,M.matte);
          if (this.near) f.at(z,.328,.04).disc(.162,.023,C.steel,M.metal);
          this.box(s*w*.34,.68,e*(l*.5+.016),.37,.19,.048,e<0?C.red:C.cream,M.paint);
        }
        if (this.mid) for (let i=0,n=bus?7:2;i<=n;i++)
          f.box((i/n-.5)*l*(bus?.92:.58)+.17*s,bus?1.8:1.21,-.05,.086,bus?1.59:.56,.057,color,M.paint);
        if (this.near) f.panel(0,.55,.02,l*.95,.079,C.bone);
      }
    },
    signal(h=4.8,red=true) {
      this.post(0,0,-.84,h,.132,C.iron);
      this.box(0,h-.68,0,.72,1.95,.49,C.black,M.paint);
      for (const side of both) for (let i=0;i<3;i++) {
        const f=this.at(0,h-.073-.615*i,side*.238,side<0?PI:0);
        const active=i===(red?0:2);
        f.disc(.231,.057,active?(red?0xfa3322:0x36ff97):[0x692921,0x62411f,0x18443d][i],active?M.light:M.glass);
        if (this.near) f.box(0,.265,.12,.58,.063,.315,C.iron,M.metal);
      }
    },
    floe(rx,rz,h) {
      const d=rz/rx;
      this.turn([[-.87,rx*.83,0x256fa4,0,0,d],[.16,rx,0x70cffa,0,0,d],
        [h*.84,rx*.96,C.ice,.025*rx,0,d],[h,rx*.85,C.snow,0,0,d]],this.n(10,7,5),M.ice,false);
      if (this.near) for (let i=0;i<3;i++) {
        const a=i*2.39;
        this.at(.53*rx*cos(a),h-.06,.56*rz*sin(a)).rock(rx*.14,rz*.21,.19,C.snow,M.snow);
      }
      return this.at(0,h,0);
    },
    penguin(h=1.1) {
      const belly=color=>this.oval(0,h*.48,h*.105,h*.207,h*.339,h*.153,color);
      this.oval(0,h*.46,0,h*.243,h*.4,h*.228,C.navy);
      belly(C.bone);
      this.oval(0,h*.853,h*.073,h*.169,h*.162,h*.165,C.black);
      this.rod([0,h*.83,h*.18],[0,h*.808,h*.395],h*.057,h*.015,C.orange,M.paint,5,true);
      if (this.mid) for (const s of both) {
        this.box(h*.11*s,.055*h,.055*h,h*.13,h*.11,h*.31,C.orange);
        this.rod([h*.21*s,h*.68,0],[h*.32*s,h*.29,-h*.051],h*.084,h*.024,C.navy,M.paint,4);
        this.oval(h*.122*s,h*.737,h*.102,h*.055,h*.11,h*.075,C.gold);
        if (this.near) this.box(.136*s*h,.89*h,.167*h,.031*h,.036*h,.038*h,C.white);
      }
      if (!this.mid) this.box(0,.057*h,0,h*.31,.13*h,.27*h,C.gold);
    },
    keel(color=C.ice) {
      this.silt(-2.66,7.53,7.26,0x1e6087);
      const a=[[-6,-2.61,.3],[-3.4,-2.87,-3.3],[2.5,-2.77,-4.2],[6.1,-2.7,-.34],[3.6,-2.5,4.2],[-2.25,-2.68,4.58]];
      const ring=a.map(([x,y,z])=>[x,y,z,0x183f7f]);
      const mid=a.map(([x,,z],i)=>[x*.73,-1.47+.22*sin(i),z*.7,0x2886be]);
      const top=a.map(([x,,z],i)=>[x*.45+.88,-.39+.22*cos(i),z*.34,color]);
      this.skin([ring,mid,top],M.ice,false);
      this.cap(top,[.42,-.084,.15,C.white],M.ice);
      this.cap(ring,[0,-2.96,0,0x225d98],M.ice,true);
      for (const i of this.near?[5,1,3]:[5]) {
        const pt=(p,d)=>[p[0],p[1]+.017,p[2]+d];
        this.line([pt(ring[i],.02),pt(mid[i],.02),pt(top[i],.02),[.42,-.049,.15]],this.near?.041:.047,C.snow,M.snow);
      }
      if (this.mid) for (let j=0;j<this.n(7,3,0);j++)
        this.at(4.5*sin(2.4*j),-2.51,4.6*cos(2.4*j)).rock(.68,.76,.93,C.ice,M.ice);
    },
    launch(l=8.8,b=2.76,c=C.bone,cap=C.navy) {
      this.hull(l,b,.8,c,.58);
      this.box(0,1.13,-.36,b*.73,.67,l*.53,c,M.paint);
      this.box(0,1.79,-.67,b*.68,.69,l*.34,C.glass,M.glass);
      this.box(0,2.18,-.67,b*.74,.16,l*.39,cap,M.paint);
      if (this.mid) {
        for (const s of both) for (const z of [-.16,0,.16])
          this.box(b*.34*s,1.8,z*l-.67,.09,.75,.07,c,M.metal);
        this.post(0,-.87,2.19,3.35,.055,C.iron);
        this.box(0,3.33,-.87,.67,.094,.12,C.bone,M.metal);
      }
      if (this.near) for (const s of both)
        this.at(b*.435*s,.8,0,s*PI/2).rail(l*.57,.53,5,C.white);
    },
    wheelhouse(w,d,h,color=C.bone) {
      this.box(0,h*.5,0,w,h,d,color,M.paint);
      for (const s of both) {
        this.at(0,h*.31,s*d*.5,s<0?PI:0).face(w,h*.69,3,1,C.glass,C.cream);
        this.at(w*.5*s,h*.31,0,s*PI*.5).face(d,h*.69,4,1,C.glass,C.cream);
      }
      this.box(0,h+.04,0,w+.39,.17,d+.39,C.bone,M.paint);
    },
    tug(length,beam,color=C.red) {
      this.hull(length,beam,1.5,color,.91,C.steel);
      this.box(0,2.13,0,beam*.7,1.3,length*.58,C.bone,M.paint);
      this.at(0,2.74,length*.077).wheelhouse(beam*.72,length*.31,1.99,C.cream);
      this.at(0,4.79,.73).mast(3.41,C.iron);
      for (const s of both) {
        const p=this.at(s*beam*.225,0,-length*.201);
        p.post(0,0,2.77,4.8,.47,color,M.paint);
        p.post(0,0,4.76,5.34,.476,C.black);
        for (let i=-2;i<=2;i++) {
          const f=this.at(s*beam*(i===2?.416:.484),1.13,i*length*.166,s*PI*.5);
          f.ring(.48,.49,.173,C.black,M.matte);
          if (this.near) f.line([[0,.39,.2],[0,.7,-.11]],.038,C.steel);
        }
        if (this.mid) this.at(s*beam*.425,1.5,.1,s*PI*.5).rail(length*.51,.69,6);
      }
    },
    cleat(boat,poleZ,deckY,poleX=2.5) {
      this.post(poleX,poleZ,-.88,1.41,.2,C.timber,M.wood);
      this.post(poleX,poleZ,1.32,1.59,.23,C.bone,M.paint);
      boat.tie([0,deckY,poleZ*.82],this,[poleX,1.32,poleZ]);
    },
    crater(r,h,lava=true) {
      const n=this.n(18,12,8), tuff=lava==='tuff', rock=tuff?0x816046:lava?C.basalt:C.ice;
      const c=tuff?0xc78337:lava?0xff5322:0x4393bc;
      const ring=(y,w,c,f=0)=>Array.from({length:n},(_,i)=>{
        const a=i*TAU/n, d=r*w*(.94+.056*sin(a*5));
        return [cos(a)*d,y+f*(.5+.46*sin(a*3)),sin(a)*d,c];
      });
      const base=ring(-Math.min(.86,h*.24),1,tint(rock,.55));
      const outer=ring(h*.69,.69,tint(rock,.87),h*.2);
      const rim=ring(h*.84,.51,tint(rock,1.25),h*.16);
      const pit=ring(h*.57,.45,tint(c,.76));
      this.skin([base,outer,rim,pit],lava?M.rock:M.ice,false);
      this.cap(pit,[0,h*.56,0,c],lava?M.lava:M.ice);
      if (this.mid && lava===true) for (let i=0;i<n;i+=3) {
        const d=Math.min(.14,h*.059);
        for (const [a,b] of [[pit[i],rim[i]],[rim[i],outer[i]],[outer[i],base[i]]]) {
          const t=.45+.21*cos(i);
          const mid=[a[0]*(1-t)+b[0]*t+.7*d,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t-.8*d];
          this.rod(a,mid,d*.75,d*1.14,0xff4b15,M.lava,4);
          this.rod(mid,b,d*1.14,d*.73,0xff8616,M.lava,4);
        }
      }
    },
    drift() {
      // Exact emitter contact in any wind. Orient the local +Z axis downwind.
      const {yaw,x,z}=this, phase=x*.37+z*.52;
      return this.moving((t,w)=>{
        const wx=w?.windX||0,wz=w?.windZ||0;
        const heading=Math.atan2(wx,wz)-yaw;
        return [0,0,0,heading,Math.min(.38,Math.hypot(wx,wz)*.021),.065*sin(t*1.6+phase)];
      });
    },
    plume(h,color=C.snow,scale=1,snow=false) {
      // A translucent volume stays legible even from the far bank. Its
      // narrow wet core broadens into separate lobes as it rises and cools.
      const p=this.drift(), phase=this.x*.37+this.z*.52;
      const count=this.n(5,4,3);
      for (let j=0;j<count;j++) {
        const u=(j+.6)/count, a=5*u+phase, r=scale*(.29+.5*u);
        const x=scale*.36*u*cos(a),z=scale*(snow?2.36:1.04)*u*u+.26*r*sin(a);
        const ry=h*(.84+.34*u)/count;
        p.oval(x,h*u,z,r,ry,r*(snow?1.5:1.14),color,M.veil);
      }
      if (snow && this.mid) for(let j=0;j<this.n(21,9,0);j++){
        const u=.13+.87*j/21,a=phase+j*2.39;
        const x=scale*u*cos(a),z=scale*u*(2.36*u+sin(a));
        p.rod([x,h*u,z],[x+.07*sin(a),h*u+.18,z+.46*u],.04,.013,C.white,M.spray,3);
      }
    },
    spray(h,color=C.snow,scale=1) {
      // Breaking waves use denser, short, curling sheets.
      const p=this.drift(),phase=this.x*.37+this.z*.52;
      const n=this.n(10,6,4);
      for (let j=0;j<this.n(3,2,1);j++) {
        const ribbon=(i,side)=>{
          const u=i/n, a=4.5*u+phase+j*2.09;
          const w=scale*(.13+.44*sin(PI*u));
          return [scale*u*.53*cos(a)+side*w*cos(j),h*u*(1-.16*j),scale*u*(u+.41*sin(a))+side*w*sin(j)];
        };
        for(let i=0;i<n;i++) p.quad(ribbon(i,-1),ribbon(i,1),ribbon(i+1,1),ribbon(i+1,-1),color,M.spray);
      }
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,TAU,tint,mix}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;
  Object.assign(Frame.prototype,{
    dome(rx,rz,h,c=C.glass,rib=C.bone,mat=M.glass,panes=8) {
      const n=this.n(6,4,3);
      const slice=i=>Math.PI*.493*i/n;
      const rings=Array.from({length:n+1},(_,i)=>[h*sin(slice(i)),rx*cos(slice(i)),c,0,0,rz/rx]);
      this.turn(rings,this.n(panes*2,panes,Math.max(6,panes>>1)),mat);
      if (rib && this.mid) for (let i=0;i<panes;i++) {
        const a=TAU*i/panes;
        this.line(rings.map(([y,r])=>[r*cos(a)*1.004,y,r*sin(a)*rz/rx*1.004]),.067,rib,M.metal);
      }
    },
    arch(rx,ry,thick,d,c=C.bone,mat=M.rock) {
      const n=this.n(13,9,5);
      const p=(j,u,s)=>{
        const a=j*PI/n;
        return [cos(a)*(rx+u),sin(a)*(ry+u),s*d*.5];
      };
      for(let j=0;j<n;j++){
        for(const s of both){
          const a=s>0?j:j+1,b=s>0?j+1:j;
          this.quad(p(a,0,s),p(a,thick,s),p(b,thick,s),p(b,0,s),
            this.near&&j%2?tint(c,.87):c,mat);
        }
        this.quad(p(j,0,1),p(j+1,0,1),p(j+1,0,-1),p(j,0,-1),tint(c,.74),mat);
        this.quad(p(j,thick,-1),p(j+1,thick,-1),p(j+1,thick,1),p(j,thick,1),c,mat);
      }
    },
    stairs(count,width,rise,run,color=C.stone,mat=M.rock) {
      const n=this.n(count,Math.ceil(count*.67),Math.ceil(count*.38));
      for(let i=1;i<=n;i++) {
        const y=rise*i/n;
        this.box(0,y*.5,-run*(i-.5)/n,width,y,run/n+.01,i%2?tint(color,1.09):color,mat);
      }
      return this.at(0,rise,-run);
    },
    cove(r,b,h,color=C.sand,angle=1.48) {
      const n=this.n(24,16,10);
      const section=(i,offset,y,c)=>{
        const u=(i/n-.5)*2,a=u*angle, w=b*(1-.83*u*u),d=r+w*offset;
        return [d*sin(a),y>0?y*(1-.6*u*u):y,r*.49-d*cos(a),c];
      };
      const rows=Array.from({length:n+1},(_,i)=>[
        section(i,-1,-.93,tint(color,.58)),section(i,-.93,.11,color),section(i,-.6,h*.79,color),
        section(i,.1,h,color),section(i,.77,h*.69,color),section(i,1,.05,color),section(i,1,-.93,tint(color,.58)),
      ]);
      this.skin(rows,M.sand);
      for(const s of both) {
        const i=s<0?0:n;
        this.cap(rows[i],section(i,0,-.34,color),M.sand,s<0);
      }
    },
    shell(size,color=C.pink,pearl=true) {
      // Scalloped lips grow from a broad hinge. The lower valve cups the
      // pearl above the sand instead of passing through its support plane.
      const small=size<1.43;
      const n=small?this.n(12,8,6):this.n(20,12,8), bands=small?this.n(3,2,2):this.n(5,3,2);
      for(const top of both) {
        const p=(i,t)=>{
          const u=i/n-.5,a=2.76*u, ripple=.041*cos(PI*i);
          const x=(.25+.92*t)*sin(a);
          const s=.45+.72*cos(a)+ripple;
          const y=top>0?.145+t*(s+.18):.14-.07*sin(PI*t)+(.28+ripple)*t*t;
          const z=top>0?-.32*sin(PI*t)+t*(.13+ripple):t*(s+.13);
          return [size*x,size*y,size*z];
        };
        for(let i=0;i<n;i++) for(let j=0;j<bands;j++){
          const a=j/bands,b=(j+1)/bands;
          const c=i%2?tint(color,1.08):mix(color,C.cream,.11);
          this.quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),j===bands-1?mix(c,C.cream,.53):c,M.fabric);
          if(this.near&&i%(small?4:2)===0)this.rod(p(i,a),p(i,b),size*.013,size*.018,C.bone,M.rock,3);
        }
      }
      this.oval(0,.085*size,.21*size,.41*size,.099*size,.3*size,color,M.rock);
      if(pearl)this.oval(0,size*.48,size*.64,size*.33,size*.33,size*.33,0xfffcf4,M.glass);
    },
    clock(r,face=C.bone,hands=C.navy,hour=10,minute=4) {
      this.disc(r,.14,face);
      if (this.mid) this.at(0,0,.14).ring(r,r,.078*r,C.gold);
      for(let i=0;i<this.n(12,4,0);i++) {
        const a=TAU*i/this.n(12,4,1);
        this.box(.79*r*cos(a),.79*r*sin(a),.154,.093*r,.093*r,.027,hands);
      }
      const long=TAU*minute/60,short=TAU*(hour+minute/60)/12;
      this.rod([0,0,.19],[.71*r*sin(long),.71*r*cos(long),.19],.06*r,.04*r,hands,M.paint,5,true);
      this.rod([0,0,.19],[.54*r*sin(short),.54*r*cos(short),.19],.08*r,.054*r,hands,M.paint,5,true);
    },
    jet(w,h,color=0x94d8ed) {
      const sides=this.n(7,5,4);
      this.rod([0,.01,0],[0,h,0],w*.45,w*.22,color,M.falls,sides);
      for(let i=0;i<this.n(7,5,3);i++) {
        const f=this.at(0,0,0,i*TAU/this.n(7,5,3));
        const count=this.n(10,6,4),p=j=>{
          const u=j/count;
          return [0,h*.84*4*u*(1-u),w*4*u];
        };
        for(let j=1;j<=count;j++) f.rod(p(j-1),p(j),w*.1,w*.098,color,M.falls,4);
      }
    },
    tiles(w,d,nx,nz,c1,c2) {
      this.box(0,-.22,0,w,.39,d,C.stone,M.rock);
      const cols=this.n(nx,Math.max(2,nx>>1),2),rows=this.n(nz,Math.max(2,nz>>1),2);
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const x=(i/cols-.5)*w,z=(j/rows-.5)*d,a=x+w/cols*.97,b=z+d/rows*.97;
        this.quad([x,0,z],[x,0,b],[a,0,b],[a,0,z],(i+j)%2?c1:c2,M.paint);
      }
    },
    ferry(l=16,b=5,c=C.blue) {
      this.hull(l,b,1.42,c,1,C.steel);
      this.box(0,2.49,-.41,b*.9,2.22,l*.76,C.bone,M.paint);
      this.at(0,3.51,l*.12).wheelhouse(b*.86,l*.35,1.63);
      this.post(0,-.29*l,3.55,5.08,.64,c,M.paint);
      this.post(0,-.29*l,5.04,5.42,.65,C.iron);
      for(const s of both) this.at(s*b*.45,1.42,-.41,s*PI*.5).face(l*.75,2.17,8,1,C.glass,C.white);
      this.at(0,5.16,l*.12).mast(2.13,C.steel);
    },
    // Circular courses fit entirely within their harbour pocket. The local
    // tangent is analytic, so reverse and seek cannot flip a passing vessel.
    orbit(radius,period,phase,l,b,draft) {
      return this.float(l,b,draft,t=>{
        const a=TAU*t/period+phase;
        return [radius*sin(a),radius*cos(a),a+(period>0?1:-1)*PI*.5];
      });
    },
    wake(l,b,len=3) {
      for(const s of both){
        const p=(t,w)=>[s*(b*(.34+.42*t)+w),.11+.03*sin(t*9),-l*.44-len*t];
        const n=this.n(7,4,2);
        for(let i=0;i<n;i++){
          const a=i/n,c=(i+1)/n;
          this.quad(p(a,0),p(c,0),p(c,.41*(1.1-c)),p(a,.41*(1.1-a)),0xb8eee9,M.spray);
        }
      }
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI}=Math;
  Object.assign(Frame.prototype,{
    arcade(count,w,h,depth,c=C.bone,mat=M.rock){
      const step=w/count,width=step*.18,rise=Math.min(step*.44,h*.51);
      for(let j=0;j<=count;j++) {
        const x=step*j-w*.5;
        this.box(x,h*.5,0,width,h,depth,c,mat);
        if(this.mid){
          this.box(x,.18,0,width+.23,.36,depth+.19,tint(c,.73),mat);
          this.box(x,h-rise-.23,0,width+.24,.29,depth+.24,tint(c,1.08),mat);
        }
        if(j===count)continue;
        this.at(x+.5*step,h-rise,0).arch((step-width)*.5,rise-.11,width*.73,depth,c,mat);
      }
      this.box(0,h+.14,0,w+width+.21,.39,depth+.31,tint(c,.92),mat);
    },
    chain(count,size,c=C.iron){
      for(let i=0;i<count;i++) {
        const a=i%2?.24:1.41;
        this.at(0,i*size*1.36,0,a).ring(size*.67,size,size*.16,c);
      }
    },
    bell(h,c=0xa37434){
      this.turn([[0,h*.53,tint(c,.72)],[.12*h,h*.51,c],[h*.29,h*.38,c],
        [.76*h,.32*h,c],[.94*h,h*.22,tint(c,1.32)],[h,.09*h,c]],this.n(16,10,7),M.metal);
      this.oval(0,-.061*h,0,.118*h,.17*h,.118*h,C.iron,M.metal);
      if(this.mid)this.at(0,.12*h,0).ring(.51*h,.51*h,.031*h,C.gold,M.metal,true);
      if(this.near)this.at(0,.91*h,0).ring(.16*h,.24*h,.043*h,c);
    },
    house(w,d,h,c,roof=C.rust,shutter=C.blue) {
      this.box(0,h*.5,0,w,h,d,c,M.matte);
      const n=Math.max(2,Math.floor(w/2.5)),floors=Math.max(1,Math.floor(h/2.82));
      for(const s of both) {
        const a=this.at(0,0,s*d*.5,s<0?PI:0);
        const dx=w/n,dy=h/floors;
        for(let i=0;i<floors;i++){
          for(let j=0;j<n;j++){
            const x=dx*(.5+j)-w*.5,y=dy*(i+.54);
            a.panel(x,y,.031,dx*.42,dy*.54,C.glass,M.glass);
            if(this.mid)for(const e of both)
              a.panel(x+e*.29*dx,y,.047,.116*dx,dy*.56,shutter,M.wood);
            if(this.near)a.box(x,y-.27*dy,.049,dx*.84,.107,.326,C.bone,M.rock);
          }
          if(this.mid)a.panel(0,dy*(i+.97),.026,w,.081,tint(c,.72));
        }
        this.at(w*.5*s,0,0,s*PI*.5).face(d,h,Math.max(2,n-1),floors,C.glass,c);
      }
      if(roof)this.at(0,h+.17,0).roof(w+.34,d+.45,Math.min(w*.24,1.51),roof,M.rock,.84);
      else this.box(0,h+.064,0,w+.33,.224,d+.33,C.bone,M.rock);
    },
    railBed(length,width,metal=C.steel) {
      const n=this.n(14,9,5);
      for(let i=0;i<n;i++)this.box(0,.1,length*((i+.5)/n-.5),width*1.43,.2,.29,C.timber,M.wood);
      for(const s of both)this.box(s*width*.5,.31,0,.119,.23,length,metal,M.metal);
    },
    wedge(w,h,d,c=C.bone) {
      const x=w*.5,z=d*.5;
      for(const s of both)this.tri([-s*x,0,s*z],[s*x,0,s*z],[0,h,s*z],c,M.rock);
      for(const s of both) this.quad([s*x,0,-z],[s*x,0,z],[0,h,z],[0,h,-z],c,M.rock);
      this.box(0,.02,0,w,.079,d,c,M.rock);
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,tint,mix}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;
  Object.assign(Frame.prototype,{
    // Broadleaf blade with a raised spine, two folds and a drooping tip.
    leaf(length,width,rise,color=C.leaf){
      const n=this.n(6,4,2);
      const p=(u,v)=>[width*v*Math.pow(Math.sin(PI*u),.76),
        rise*u+.22*length*sin(PI*u)-Math.abs(v)*.23*width*sin(PI*u),length*u];
      for(const s of both)for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n,c=tint(color,s<0?.85:1.04);
        if(i===0)this.tri(p(0,0),p(b,s),p(b,0),c,M.leaf);
        else if(i+1===n)this.tri(p(a,0),p(a,s),p(1,0),c,M.leaf);
        else this.quad(p(a,0),p(a,s),p(b,s),p(b,0),c,M.leaf);
        if(this.near&&s>0)this.rod(p(a,0),p(b,0),.027,.023,tint(color,1.31),M.leaf,3);
      }
    },
    trunk(h,r,lean=.22,color=C.timber){
      this.turn([[-.65,r*1.14,tint(color,.73)],[.15*h,r,color],[.63*h,r*.67,color,r*lean],
        [h,r*.53,color,r*lean*1.7],[h,.48*r,C.oak,r*lean*1.7]],this.n(11,8,6),M.wood,false);
      for(let j=0;j<this.n(7,5,4);j++){
        const a=j*2.39,q=this.at(0,0,0,a);
        q.rod([0,h*.53,0],[0,h*.26,r*1.54],r*.37,r*.29,color,M.wood,5);
        q.rod([0,h*.26,r*1.54],[0,-.28,r*2.26],r*.29,r*.18,color,M.wood,5);
      }
    },
    // The width at the crest and horizontal reach are independent. M.falls
    // supplies the moving streaks. The toe stays at the lower pool datum.
    fall(width,height,reach,color=0x9ce5e9){
      const n=this.n(9,6,3),count=this.n(9,5,3);
      const p=(i,t)=>{
        const u=(i/count-.5)*2;
        return [u*width*(.5+.097*t),height*(1-t*t)-.09*t,reach*t+.04*width*cos(i*4.12)*(.13+.87*t)];
      };
      for(let j=0;j<count;j++){
        const c=tint(color,.91+.11*cos(j*1.76));
        for(let i=0;i<n;i++){
          const a=i/n,b=(i+1)/n;
          this.quad(p(j,a),p(j+1,a),p(j+1,b),p(j,b),c,M.falls);
          if(this.near&&j%3===0)this.rod(p(j,a),p(j,b),.046,.051,C.snow,M.falls,3);
        }
        const [x,y,z]=p(j+.5,1);
        this.bead(x,y+.22,z,width*.83/count,.35+.11*cos(j),.81,C.white,M.spray);
      }
    },
    bird(h,color=C.white){
      const p=(x,y,z)=>[x*h,y*h,z*h];
      this.oval(...p(0,.39,0),.22*h,.22*h,.49*h,color);
      this.oval(...p(0,.63,.36),.178*h,.184*h,.21*h,color);
      this.rod(p(0,.61,.53),p(0,.56,.81),.067*h,.017*h,C.gold,M.paint,5,true);
      this.tri(p(-.14,.42,-.33),p(.14,.42,-.33),p(0,.49,-.77),color,M.fabric);
      for(const s of both){
        this.rod(p(.09*s,0,0),p(.11*s,.28,0),.024*h,.027*h,C.gold,M.paint,4);
        this.oval(...p(.16*s,.416,-.074),.121*h,.16*h,.38*h,mix(color,C.steel,.21));
        if(this.mid)this.bead(...p(.15*s,.67,.46),.023*h,.032*h,.033*h,C.black);
      }
    },
    // A three-cornered sail with a sewn foot, luff and a permanent camber.
    sail(a,b,d,c,fullness=.15){
      const n=this.n(7,4,2);
      const point=(i,j)=>{
        const u=i/n,v=j/n;
        const p=a.map((x,k)=>x*(1-u-v)+b[k]*u+d[k]*v);
        p[0]+=fullness*u*v*(1-u-v)*27;
        return p;
      };
      for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
        const q=point(i,j),r=point(i+1,j),s=point(i,j+1);
        this.tri(q,r,s,c,M.fabric);
        if(i+j+1<n)this.tri(r,point(i+1,j+1),s,c,M.fabric);
        if(this.near&&i===0)this.rod(q,s,.027,.027,C.oak,M.fabric,3);
        if(this.mid&&j===0)this.rod(q,r,.038,.038,C.bone,M.fabric,3);
      }
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,TAU,tint}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;
  Object.assign(Frame.prototype,{
    wheel(r,w,n,c=C.wood,mat=M.wood){
      // On distant handcarts the rim is smaller than the head of a screw
      // on a close wheel. Keep both tyre faces and a legible rolling edge.
      if(!this.mid&&r<1){
        this.rod([0,0,-.52*w],[0,0,.52*w],r,r,c,mat,7,true);
        return;
      }
      if(this.near)for(const s of both)this.at(0,0,s*w*.42).ring(r,r,r*.084,c,mat);
      else this.ring(r,r,Math.min(w*.37,r*.14),c,mat);
      this.rod([0,0,-.7*w],[0,0,.7*w],r*.23,r*.23,tint(c,.67),mat,this.n(12,9,6),true);
      const count=this.mid?n:Math.min(6,n);
      for(let i=0;i<count;i++){
        const a=i*TAU/count,x=r*cos(a),y=r*sin(a);
        this.rod([0,0,0],[x,y,0],.061*r,.067*r,c,mat,this.n(5,4,3));
        if(this.near)this.rod([x,y,.49*w],[x,y,-.49*w],.083*r,.083*r,tint(c,.81),mat,5,true);
      }
    },
    reel(r,w,c=C.rust){
      this.rod([0,0,-.46*w],[0,0,.46*w],r*.76,r*.76,c,M.metal,this.n(16,12,8),true);
      for(const s of both){
        this.at(0,0,.44*s*w,s===1?0:PI).disc(r,w*.08,C.oak,M.wood);
        this.at(0,0,.52*s*w,s===1?0:PI).disc(.21*r,.13*w,C.iron,M.metal);
      }
      if(this.mid)for(let i=-2;i<=2;i++)this.at(0,0,w*.16*i).ring(r*.75,r*.75,w*.073,c);
    },
    // The short ends have paired doors. Roof and doors share exact
    // stacking extents with the frame, including at the most distant LOD.
    container(l,b,h,c){
      this.box(0,h*.5,0,l,h,b,c,M.metal);
      const rib=tint(c,.71);
      for(const s of both){
        const q=this.at(l*.5*s,0,0,s*PI*.5);
        q.panel(0,.5*h,.019,.88*b,.89*h,rib,M.metal);
        if(this.mid)for(const e of both){
          q.box(b*.18*e,h*.5,.054,.062,.87*h,.078,C.steel,M.metal);
          this.box(l*.47*e,h*.5,b*.5*s,.15,h,.089,rib,M.metal);
        }
        if(this.near){
          const n=Math.floor(l/.41);
          for(let i=0;i<n;i++){
            const x=((i+.5)/n-.5)*.88*l,z=b*.5*s;
            for(const sign of both)this.quad([x+sign*.087,.05*h,z],[x,.05*h,z+.06*s],
              [x,.95*h,z+.06*s],[x+sign*.087,.95*h,z],rib,M.metal);
          }
          q.panel(-b*.3,h*.61,.071,.171*b,.34*h,C.cream);
        }
      }
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,TAU}=SeaRace.sceneryKit.backdrops;
  const {sin,cos}=Math;
  Object.assign(Frame.prototype,{
    // Admiralty anchor flat on the bed. The ring lies towards +Z.
    anchor(l,c=C.iron){
      this.rod([0,0,-.44*l],[0,0,.38*l],.057*l,.039*l,c,M.metal,this.n(10,8,5),true);
      this.rod([-.28*l,0,.26*l],[.28*l,0,.26*l],.033*l,.039*l,c,M.metal,this.n(9,7,5),true);
      this.at(0,0,.46*l).ring(.09*l,.09*l,.026*l,c,M.metal,true);
      for(const s of both){
        this.line([[0,0,-.41*l],[.17*l*s,0,-.37*l],[.27*l*s,0,-.29*l],[.33*l*s,0,-.156*l]],
          .041*l,c,M.metal,this.n(9,6,4));
        this.rod([.31*l*s,0,-.24*l],[.27*l*s,.016*l,-.073*l],.094*l,.011*l,c,M.metal,5,true);
        if(this.near)this.bead(.281*l*s,0,.26*l,.054*l,.054*l,.054*l,c,M.metal);
      }
    },
    lighthouse(h,r,c=C.red){
      this.turn([[0,r,C.iron],[.09*h,r,C.bone],[.27*h,r*.87,C.bone],[.28*h,r*.88,c],[.46*h,r*.79,c],
        [.47*h,r*.78,C.bone],[.67*h,r*.67,C.bone],[.69*h,r*.67,c],[.76*h,r*.67,c],[.77*h,r,C.iron],
        [.8*h,r,C.iron]],this.n(16,12,8),M.paint);
      this.post(0,0,h*.79,h*.94,r*.54,0xffd77e,M.light);
      this.turn([[.93*h,r*.69,C.iron],[h,.11*r,C.iron]],this.n(12,9,6),M.metal);
      if(this.mid)for(let i=0;i<6;i++){
        const a=i*TAU/6;
        this.post(.56*r*cos(a),.56*r*sin(a),h*.79,h*.94,.055,C.iron);
      }
      if(this.near){
        this.at(0,h*.85,0).ring(.92*r,.92*r,.057,C.bone,M.metal,true);
        for(let i=0;i<8;i++){
          const a=i*TAU/8;
          this.post(.92*r*cos(a),.92*r*sin(a),h*.79,h*.85,.044,C.steel);
        }
      }
      for(const s of both)this.box(0,.154*h,.89*r*s,.47*r,.212*h,.22*r,C.iron,M.wood);
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,TAU,tint}=SeaRace.sceneryKit.backdrops;
  const {sin,cos,PI}=Math;
  Object.assign(Frame.prototype,{
    star(r,n,c=C.gold,mat=M.metal){
      const p=i=>{
        const a=i*PI/n,d=i%2?r*.41:r;
        return [d*sin(a),d*cos(a),0];
      };
      for(let i=0;i<2*n;i++)this.tri([0,0,r*.17],p(i),p(i+1),i%2?tint(c,.87):c,mat);
    },
    mosaic(r,n,c1,c2){
      const steps=2*n;
      this.turn([[-.51,r,C.stone],[0,r,tint(c2,.71)]],this.n(steps,steps,Math.max(8,n)),M.rock);
      const point=(i,d,y=.043)=>[r*d*sin(i*TAU/steps),y,r*d*cos(i*TAU/steps)];
      for(let j=0;j<steps;j++){
        const d=j%2?.78:.41,e=1.19-d;
        this.tri([0,.045,0],point(j,d),point(j+1,e),c1,M.rock);
        this.quad(point(j,d),point(j,.81),point(j+1,.81),point(j+1,e),c2,M.rock);
        if(this.mid)this.quad(point(j,.83),point(j,.98),point(j+1,.98),point(j+1,.83),j%2?c2:c1,M.rock);
        if(this.near)this.quad(point(j,.08,.063),point(j,.27,.063),point(j+1,.27,.063),point(j+1,.08,.063),C.bone,M.rock);
      }
    },
    column(h,r,c=C.bone){
      this.turn([[0,r*1.41,tint(c,.77)],[h*.11,r*1.41,c],[h*.15,r,c],[h*.79,.86*r,c],
        [.84*h,1.26*r,tint(c,.81)],[.93*h,r*1.29,c]],this.n(12,9,6),M.rock,false);
      this.box(0,.962*h,0,3*r,.092*h,3*r,c,M.rock);
      if(this.near)for(let i=0;i<6;i++){
        const a=i*TAU/6;
        this.rod([.97*r*cos(a),h*.14,.97*r*sin(a)],[.83*r*cos(a),.8*h,.83*r*sin(a)],r*.088,r*.08,
          tint(c,.81),M.rock,4);
      }
    },
    tent(r,h,c=C.red,t=C.bone,n=10){
      this.post(0,0,0,h,.148,C.timber,M.wood,.095);
      const p=(j,d,y)=>[sin(j*TAU/n)*d*r,h*y,cos(j*TAU/n)*d*r];
      for(let j=0;j<n;j++){
        const col=j%2?c:t;
        this.tri(p(j,1,.62),p(j+1,1,.62),[0,h,0],col,M.fabric);
        this.quad(p(j,1,.62),p(j+1,1,.62),p(j+1,1,.53),p(j,1,.53),col,M.fabric);
        if(j%2===0)this.post(sin(j*TAU/n)*r,cos(j*TAU/n)*r,0,.61*h,.087,C.timber,M.wood);
        if(this.mid&&j%2===0)this.rod(p(j,1,.62),p(j,1.33,0),.041,.039,C.straw,M.fabric,4);
      }
      this.at(0,h-.23,0).flag(.52,c);
      this.post(0,0,h-.26,h+.32,.049,C.iron);
    },
  });
})();

(() => {
  "use strict";
  const {Frame,C,M,both,tint}=SeaRace.sceneryKit.backdrops;
  const {PI}=Math;
  Object.assign(Frame.prototype,{
    battlement(w,d,h,n,c=C.stone){
      this.box(0,h*.5,0,w,h,d,c,M.rock);
      this.box(0,h-.19,0,w+.26,.46,d+.26,tint(c,.86),M.rock);
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5),spacing=w/n;
        this.box(x,h+.56,0,spacing*.59,1.14,d,c,M.rock);
        if(this.mid)for(const s of both)this.panel(x,h*.69,s*(d*.5+.023),.21,1.11,0x483a37,M.rock);
        if(this.near&&j%2)this.box(x,h*.41,d*.49,.89,.34,.19,tint(c,.79),M.rock);
      }
    },
    barrel(r,h,c=C.wood){
      if(!this.mid){
        this.turn([[0,r*.84,C.timber],[.49*h,r,c],[h,r*.84,C.oak]],6,M.wood,false);
        return;
      }
      const sides=this.near?12:8;
      this.turn([[0,r*.84,C.timber],[.16*h,r*.94,c],[.5*h,r,c],[.84*h,r*.94,c],[h,r*.84,C.oak]],
        sides,M.wood,false);
      for(const y of [.17,.83]){
        this.turn([[(y-.039)*h,r*.971,C.iron],[(y+.039)*h,r*.971,C.iron]],sides,M.metal,false,false);
        if(this.near)for(const s of both)this.bead(0,y*h,r*.97*s,.054*r,.054*r,.054*r,C.steel,M.metal);
      }
    },
    hipRoof(w,d,h,c=C.red){
      const frac=this.n(6,4,2);
      for(let face=0;face<4;face++){
        const f=this.at(0,0,0,face*PI*.5);
        const a=face%2?d:w,b=face%2?w:d;
        const p=(u,v)=>[u*a*.5*(1-v*.57),h*(v*v+.21*u*u*(1-v)),b*.5*(1-v*.57)];
        for(let i=0;i<frac;i++)for(let j=0;j<frac;j++){
          const x=2*i/frac-1,y=j/frac,q=x+2/frac,k=y+1/frac;
          f.quad(p(x,y),p(q,y),p(q,k),p(x,k),i%2?tint(c,.87):c,M.rock);
          if(!j)f.rod(p(x,y),p(q,y),.114,.114,C.bone,M.rock,4);
          if(!i&&this.mid)f.rod(p(x,y),p(x,k),.124,.126,C.cream,M.rock,4);
        }
      }
      this.box(0,h,0,.444*w,.21,.444*d,c,M.rock);
    },
  });
})();
