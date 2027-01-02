(() => {
  "use strict";

  const { Frame, layouts, reef, stream } = SeaRace.sceneryKit.backdrops;
  const jobs = ["L01","R01","D01","C02","C03","C01.0","C01.1"];
  function build(world,group) {
    const {id,venue} = world.track;
    const layout = layouts[id];
    if (!layout) throw Error("Missing backdrop layout " + id);
    for (const [i,key] of jobs.entries()) {
      const a=world.stations.get(id+"/"+key);
      if (!a) throw Error("Missing backdrop position " + id+"/"+key);
      const draw=layout.sections[i<4?venue.props[i]:"echo"];
      group(world,a,(model,lod)=>{
        const ctx={lod,site:venue,q:stream(a.seed),parts:world.parts,shores:world.shores};
        const m=new Frame(ctx,model.batch,model.x,model.y,model.z,model.yaw);
        if (i<5) draw(m);
        else reef(m,i-5,layout.pair);
      });
    }
  }
  SeaRace.backdrops=Object.freeze({build});
  delete SeaRace.sceneryKit.backdrops;
})();
