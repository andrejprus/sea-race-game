"use strict";

// Shared with the offline inspector. A proposal can change only authored
// dimensions and stations. Never evaluate imported files as JS or markup.
SeaRace.venueEdits = (() => {
  const R=SeaRace, axes=R.axes,venues=R.venues, berths=R.berths;
  const layout=R.plans.layoutVersion;
  const ranges={split:[19,52],merge:[44,80],gap:[1,70],building:[8,32],
    emblem:[-69,69],r2:[10,32],r3:[70,90],cue:[70,92]};
  const number=(x,a,b,k)=>{
    if(!Number.isFinite(x)||x<a||x>b)throw Error(k+" ∉ ["+a+", "+b+"]");
    return x;
  };
  function load(id) {
    if(!Object.hasOwn(venues.all,id))throw Error("trackId");
    const settings=Object.fromEntries(Object.keys(ranges).map(k=>[k,venues.get(id)[k]]));
    const [offset,skew,curl,points]=axes[id];
    return {layout,trackId:id,offset,skew,curl,points:points.map(p=>p.slice()),settings};
  }
  function apply(edit) {
    if(!edit||edit.layout!==layout||typeof edit.trackId!=="string")throw Error("layoutVersion");
    const {trackId:id,offset,skew,curl,points,settings}=edit;
    const base=load(id);
    number(offset,25,95,"B");number(skew,-.86,.86,"skew");number(curl,-.48,.48,"curl");
    if(!Array.isArray(points)||points.length!==base.points.length)throw Error("points");
    const shape=points.map((v,i)=>{
      if(!Array.isArray(v)||v.length!==2)throw Error("XY "+i);
      return v.map(q=>number(q,-820,820,"XY "+i));
    });
    let total=0;
    for(let i=0;i<shape.length;i++) {
      const [x,z]=shape[i],[x2,z2]=shape[(i+1)%shape.length];
      total+=number(Math.hypot(x-x2,z-z2),7,455,"Δ "+i);
    }
    number(total,1200,3800,"Σ");
    const [a,b]=shape[0],[c,d]=shape[1],[e,f]=shape.at(-1);
    if(Math.abs((a-c)*(b-f)-(a-e)*(b-d))>.01||(b-d)*(b-f)>=0)
      throw Error("G00 · прямая");
    const row={...venues.get(id)};
    for(const [k,[min,max]] of Object.entries(ranges))row[k]=number(settings?.[k],min,max,k);
    number(Math.abs(row.emblem),34,69,"E01");
    if(row.merge-row.split<17||row.merge-row.split>39)throw Error("F01 / F03");
    const update={...venues.all,[id]:Object.freeze(row)};
    R.venues=Object.freeze({...venues,all:Object.freeze(update),get:key=>update[key]});
    R.axes=Object.freeze({...axes,[id]:[offset,skew,curl,shape]});
    // Each alternate berth was fitted against a particular polyline.
    const reberth=offset!==base.offset||skew!==base.skew||curl!==base.curl||
      JSON.stringify(points)!==JSON.stringify(base.points)||
      ["gap","split","merge"].some(k=>row[k]!==base.settings[k]);
    R.berths=reberth?{...berths,[id]:undefined}:berths;
    return row;
  }
  function clear(){R.venues=venues;R.axes=axes;R.berths=berths;}
  return Object.freeze({apply,load,clear,ranges});
})();
