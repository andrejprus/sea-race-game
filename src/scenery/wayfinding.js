"use strict";

// Landmark-specific pennants repeat on the inside of a passage. Symbols
// are three-dimensional so a returning rider sees the same silhouette.
SeaRace.wayfinding=(()=>{
  const {M,TAU,curve,spokes,fronds}=SeaRace.sceneryKit;
  const white=0xfdf6df,night=0x102937,gold=0xfab54b,rust=0x99582c,green=0x45f5ae,red=0xff4a39;
  const pair=[-1,1];
  function token(m,key,d,lod) {
    const {ground:g,trim:k}=d;
    const steps=lod?6:11;
    const ring=(x,y,r,col,z=0,n=steps)=>curve(m,n,f=>[x+Math.cos(TAU*f)*r,y+Math.sin(TAU*f)*r,z],
      .136,.136,col,M.paint,4);
    const rod=(a,b,r=.12,col=k,end=r)=>m.rod([a[0],a[1],a[2]??0],[b[0],b[1],b[2]??0],r,end,col,M.paint,5,true);
    const box=(x,y,w,h,col=k,z=0)=>m.box(x,y,z,w,h,.28,col,M.paint);
    const orb=(x,y,r,col=k)=>m.turn([[y-r,.06,col,x],[y,r,col,x],[y+r,.06,col,x]],7,M.glass);
    const post=(col=white)=>box(0,-.55,.18,1.56,col);
    switch(key) {
      case "parking":
        box(0,.15,1.43,1.72,0x29659b);
        for(const z of [-.17,.17]){
          // From +Z, screen right is local +X. Mirror the back face.
          const s=Math.sign(z);
          box(-.29*s,.12,.17,1.18,white,z);
          for(const y of [.08,.66])box(0,y,.63,.14,white,z);
          box(.32*s,.37,.17,.59,white,z);
        }
        break;
      case "hole":case "ring":case "window":case "porthole":case "windows":case "disc":case "crater":
        if(["window","porthole","disc"].includes(key))rod([0,.16,-.19],[0,.16,.19],.62,key==="disc"?g:0x26415c);
        if(key==="crater")m.turn([[-.7,.91,g],[.08,.72,k],[.35,.86,night]],6,M.rock,false,false);
        ring(0,.15,.78,key==="hole"?0x9fe0ff:white);
        if(!lod)ring(0,.15,.58,key==="ring"?0xb37e49:k);
        if(key==="windows")for(const s of pair)ring(s*1.14,.19,.39,white);
        break;
      case "pearl":case "torch":case "alarm":case "light":case "beacon":case "lamp":case "bell":case "cap":
        post();
        if(key==="pearl"){
          m.turn([[-.59,.48,g],[-.1,.95,0xe29d8d]],9,M.rock,false,false);
          orb(0,.46,.54,white);
        }else if(key==="torch") {
          m.turn([[-.4,.28,rust],[0,.52,g],[.55,.43,k],[1.13,.03,0xffac20,.18]],6,M.lava);
        }else if(key==="bell"){
          m.turn([[-.34,.83,gold],[.12,.52,rust],[.83,.24,gold]],7,M.metal);
          orb(0,-.53,.2,gold);
        }else{
          m.turn([[-.46,.65,night],[-.24,.53,k],[.48,.46,0xffe6a3],[.62,.65,night],[.98,.12,k]],7,M.glass);
          if(key==="alarm"||key==="beacon")for(const s of pair)rod([.6*s,.48],[1.06*s,.85],.09,white);
        }
        break;
      case "basket":case "net":case "barrel":case "spool":case "bollard":case "ladle":
        m.turn([[-.74,.44,night],[-.5,.59,rust],[.36,.72,key==="basket"?0xca8b51:k],[.53,.59,rust]],8,M.wood,false);
        for(const y of [-.45,-.08,.25,.52])
          m.rod([0,y,0],[0,y+.087,0],.72,.73,key==="net"?white:gold,M.fabric,8);
        if(key==="ladle")rod([.44,.27],[.78,1.55],.13,rust);
        else if(key==="bollard"||key==="spool")box(0,.6,1.91,.37,night);
        else if(key!=="barrel")curve(m,steps,f=>[.6*Math.cos(Math.PI*f),.46+.76*Math.sin(Math.PI*f),0],.08,.08,rust,M.wood);
        break;
      case "fan":case "palm":case "feather":case "lily":case "vine":
        rod([0,-1],[0,.27],.17,key==="fan"?k:0x438554);
        if(key==="palm"||key==="lily")fronds(m,0,.27,0,1.26,key==="lily"?0xed9fbe:0x9abb31,M.leaf,7);
        else for(let j=0;j<3;j++)for(const s of pair) {
          const y=j*.41-.5,col=key==="fan"?k:0x65a353;
          rod([0,y],[s*(1.02-j*.23),y+.77],.15,col,.09);
          rod([s*(1.02-j*.23),y+.73],[s*(1.02-j*.23),y+.99],.11,key==="fan"?white:gold);
        }
        break;
      case "gear":case "wheel":case "hub":case "propeller":case "clock":case "counterweight":case "gong":
        if(key!=="clock"&&key!=="gong")spokes(m,0,0,0,1,[g,k],!lod);
        else {
          rod([0,0,-.12],[0,0,.12],.98,key==="gong"?0xb88032:white);
          ring(0,0,.93,night);
          if(key==="clock")for(const z of pair) {
            rod([0,0,z*.2],[0,.68,z*.2],.062,night);
            rod([0,0,z*.2],[z*.43,-.14,z*.2],.09,night);
          }else orb(0,0,.36,gold);
        }
        if(key==="gear")for(let j=0;j<9;j++){
          const a=j*TAU/9;
          rod([Math.cos(a),Math.sin(a)],[1.23*Math.cos(a),1.23*Math.sin(a)],.142,gold);
        }
        if(key==="propeller")for(let i=0;i<3;i++){
          const a=i*TAU/3;
          rod([0,0],[.86*Math.cos(a),.86*Math.sin(a)],.06,white,.24);
        }
        break;
      case "pipe":case "vents":case "crystal":case "pillar":case "drill":case "spike":case "fang":case "teeth":case "ski":
        for(const s of pair){
          const x=s*.48;
          const col=key==="fang"?0x4ab79b:key==="vents"?0xff712c:k;
          const taper=["crystal","fang","teeth","spike"].includes(key);
          rod([x,-.69],[x*.86,.64],taper?.45:.21,key==="ski"?k:g,taper?.18:.23);
          rod([x*.86,.64],[x*(taper?.55:1.04),1.12],.21,key==="ski"?white:col,taper?.02:.24);
          if(key==="drill")for(let i=0;i<3;i++)rod([x-.25,i*.36-.53],[x+.25,i*.36-.23],.072,white);
        }
        break;
      case "stripe":case "ribbon":case "sail":case "flag":case "paddle":case "prow":case "anchor":case "bone":case "rib":
        rod([0,-.84],[0,1.04],.091,white);
        if(key==="paddle"||key==="bone"||key==="rib"){
          for(const s of pair)rod([0,-.76],[s*.78,.87],.065,white,key==="paddle"?.31:.16);
        }else if(key==="anchor"){
          ring(0,.68,.26,k);
          for(const s of pair)rod([0,-.71],[s*.77,.04],.093,white,.2);
        }else if(key==="prow"){
          m.turn([[-.63,.37,g],[-.43,.97,k,0,0,.38],[.13,1.2,white,0,0,.36]],6,M.wood,false);
          orb(.69,.33,.32,k);
        }else if(key==="sail")m.tri([-.83,-.47,0],[0,1.04,0],[.82,-.47,0],k,M.fabric);
        else for(const s of pair)m.quad([0,.87,0],[s,.72,.07],[s,.12,.02],[0,.21,0],s>0?white:k,M.flag);
        break;
      case "dish":case "crescent":case "halo":case "helix":case "spiral":case "knot":case "arch": {
        post(g);
        if(key==="dish"){
          m.turn([[-.31,.19,night],[.01,.85,g],[.47,1.05,white]],steps,M.metal,false,false);
          rod([0,.04],[.13,.97],.083,night);
        }else if(key==="knot"){
          for(const s of pair)ring(.4*s,.08,.56,s>0?k:gold,s*.14);
        }else if(key==="arch")curve(m,steps,f=>[-Math.cos(f*Math.PI),Math.sin(f*Math.PI)-.2,0],.22,.22,g,M.rock);
        else if(key==="halo")ring(0,.12,.87,gold);
        else if(key==="helix")curve(m,steps*2,f=>[.65*Math.cos(2*TAU*f),2*f-.65,.55*Math.sin(2*TAU*f)],.18,.13,k,M.light);
        else curve(m,steps*2,f=>{
          const r=key==="spiral"?.13+.86*f:1;
          const a=key==="spiral"?2*TAU*f:.59+4.98*f;
          return [r*Math.cos(a),r*Math.sin(a),0];
        },.076,.22,gold,M.metal);break;
      }
      case "sphinx":case "mask":case "crown":
        if(key==="sphinx"){
          box(0,-.54,2.1,.64,g);box(0,.02,1.22,1.31,g);
          for(const s of pair)box(s*.87,-.37,.32,1.23,gold);
        }
        if(key==="mask"){
          m.turn([[-.74,.44,gold],[.12,.91,k],[1.04,.79,g]],6,M.wood,false);
          for(const s of pair)rod([.37*s,.25,-.91],[.37*s,.25,.91],.17,night);
        }else if(key==="crown"){
          box(0,-.27,1.75,.41,gold);
          for(const j of [-1,0,1])rod([j*.63,-.23],[j*.83,.67],.26,gold,.04);
        }else orb(0,1,.46,k);
        break;
      case "hexagon":case "dots":case "diamond":case "drops":case "tile":case "glass":case "shield":
        if(key==="hexagon"||key==="diamond"||key==="tile")ring(0,0,.98,k,0,key==="hexagon"?6:4);
        if(key==="tile")ring(0,0,.58,white,0,4);
        if(key==="dots")for(const s of pair)orb(s*.46,0,.39,white);
        if(key==="drops")for(const s of pair)
          m.turn([[-.68,.04,g,s*.5],[-.26,.42,0x55b8ee,s*.5],[.82,.017,white,s*.5]],6,M.glass);
        if(key==="glass"||key==="shield")
          m.turn([[-1,.1,k],[.1,.87,key==="glass"?0x6daecd:g],[.7,.84,k]],5,M.glass,false);
        break;
      case "door":case "crate":case "grid":case "cabin":case "speaker":case "number":case "screen":
        box(0,0,1.8,1.97,k);
        m.box(0,.1,0,1.5,1.48,.31,key==="cabin"?0x4092aa:night,M.paint);
        if(key==="door"||key==="cabin"){
          m.box(0,0,0,.12,1.9,.37,white,M.paint);
          box(0,.91,1.91,.16,gold);
          if(key==="cabin")box(0,1.22,.13,.69,night);
        } else if(key==="grid") {
          for(const x of [-.54,-.27,0,.27,.54])m.box(x,.02,0,.12,1.94,.39,white,M.metal);
        } else if(key==="crate") {
          for(const s of pair)rod([s*.82,-.87],[-s*.82,.87],.16,gold);
        } else if(key==="number"){
          m.box(.23,.07,0,.29,1.47,.38,white);m.box(-.03,.69,0,.66,.23,.39,white);
        } else if(key==="speaker")for(const j of [-.35,.42])ring(0,j,.32,white);
        else for(let j=0;j<3;j++)m.box(0,j*.44-.4,0,1.04,.18,.38,white);
        break;
      case "slash":case "corner":case "bracket":case "slit":case "chevron":
        if(key==="slash"){
          box(0,0,1.84,1.84,gold);
          rod([-.92,-.92],[.92,.92],.23,night);
        }else if(key==="chevron"){
          for(const s of pair)rod([-.88,s*.81],[.81,0],.21,gold);
        }else for(const s of pair) {
          box(s*.73,0,.28,1.84,key==="slit"?k:gold);
          if(key==="corner"||key==="bracket")box(s*.48,-.77,.63,.24,white);
          if(key==="bracket")box(s*.48,.77,.63,.24,k);
        }
        break;
      default:throw Error(d.id+" unknown sign "+key);
    }
  }
  function arrow(m,x,y,z,side,col) {
    for(const dir of pair)m.rod([x-.41*side,y+.68*dir,z],[x+.43*side,y,z],.18,.18,col,M.light,5,true);
  }
  function caution(m,x,y,z) {
    m.box(x,y+.51,z,1.61,.14,.12,gold,M.paint);
    m.tri([x-.61,y-.68,z],[x+.49,y-.68,z],[x+.49,y-.18,z],white,M.paint);
    m.rod([x-.64,y-.8,z-.08],[x+.64,y+.66,z-.08],.13,.13,red,M.paint,6,true);
  }
  function semaphore(world,m,entry,open) {
    const sign=world.move(m,(_,w)=>{
      const show=(w?.route?.entryOpen??true)===open;
      return [0,show?0:-35,0];
    });
    if(open) {
      // Upstream, in-plane direction of the short crossing.
      arrow(sign,0,0,-.28,-entry,green);
    }else {
      for(const s of pair)sign.rod([s*.73,.76,-.28],[-s*.73,-.76,-.28],.172,.172,red,M.light,6,true);
    }
  }
  function build(world,group) {
    const t=world.track,c=t.plan.runtime.passage,side=t.branch.side;
    const changing=t.plan.alternatives[0].alternating||t.venue.mechanic==="barge";
    for(const key of ["A04","A04.1","F01","F03"]){
      const a=world.stations.get(t.id+"/"+key);
      const far=key==="A04",merge=key==="F03",buoy=key==="F01"||merge;
      const direction=merge?side:-side;
      group(world,a,(m,lod)=>{
        const y=far?4.6:buoy?2.36:3.74;
        m.turn([[-1.85,.94,night],[.47,1.12,night],[.77,.96,gold],[1.18,.55,night]],7,M.metal,false);
        m.rod([0,.73,0],[0,y,0],.27,.23,white,M.metal,6);
        if(!buoy||!lod){
          const p=m.at(0,y+1.86,0);
          token(p,c.symbol,t.venue,lod);
        }
        const panel=m.at(0,y,0,.24*side);
        const low=c.clearance<10.5&&!merge;
        const x=low?direction*1.14:0;
        panel.box(0,0,0,low?4.52:2.86,2.34,.4,night,M.matte);
        panel.box(0,1.16,0,low?4.56:2.91,.12,.41,merge?white:gold,M.paint);
        if(low)caution(panel,-x,0,-.29);
        if(changing&&!merge) {
          const pivot=panel.at(x,0,0);
          semaphore(world,pivot,side,true);
          semaphore(world,pivot,side,false);
        } else {
          arrow(panel,x,0,-.27,direction,merge?white:green);
        }
        if(merge)for(const dz of pair)m.box(0,1.32,.62*dz,1.44,.14,.32,white,M.light);
      });
    }
  }
  return Object.freeze({token,build});
})();
