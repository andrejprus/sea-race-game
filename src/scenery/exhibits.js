(() => {
  "use strict";

  const { exhibits: kit, stream } = SeaRace.sceneryKit;
  const { recipes, sounds } = kit;
  const tracks = Object.create(null);
  const index = Object.create(null);
  const lods = Object.freeze([0,1,2]);
  const empty = Object.freeze([]);

  // Station is a percentage of the *canonical main arc*. Sign selects bank,
  // never race direction. Compilation converts p into local metres exactly once.
  function place(trackId, station, canonicalAssetId) {
    const recipe = recipes[canonicalAssetId];
    if (!recipe || !Number.isFinite(station) || Math.abs(station) >= 100 || !station)
      throw new Error("Invalid exhibit station " + trackId + "/" + canonicalAssetId);
    const list = tracks[trackId] ??= [];
    if (list.some(v=>v.canonicalAssetId===canonicalAssetId))
      throw new Error("Duplicate exhibit " + trackId + "/" + canonicalAssetId);
    const {builder, ...spec} = recipe;
    const {radius:r, height:h, depth, layer} = spec;
    if (typeof builder!=="function" || !["shore","water","bed","air"].includes(layer)
      || !Number.isFinite(spec.draft) || spec.draft < 0 || spec.draft > 60 || !spec.animation
      || !(r>0 && r<=150 && h>0 && h<=160 && depth>=0 && depth<=60)
      || spec.surfaceExcursion!=null && (layer!=="bed" || spec.animation!=="school" ||
        !(spec.surfaceExcursion>0 && spec.surfaceExcursion<=4))
      || (layer==="bed" ? depth-h+(spec.surfaceExcursion??0) < 2.4-1e-6 : depth!==0))
      throw new Error("Invalid exhibit envelope " + canonicalAssetId);
    const p = Math.abs(station)/100;
    const camera = Object.freeze({
      eye:Object.freeze(layer==="bed" ? [-.41*r,depth-.55,.87*r] : [-.62*r,h*.51+3,2*r+h*.97]),
      at:Object.freeze([0,h*.36,0]),
      fov: 56,
    });
    const source=sounds[canonicalAssetId];
    const audio=source ? Object.freeze({kind:source.kind,range:source.range}) : null;
    const entry = Object.freeze({
      canonicalAssetId, stableId:trackId+"/collection/"+canonicalAssetId, trackId,
      p, side:Math.sign(station), ...spec, lods, camera, audio,
    });
    list.push(entry);
    (index[canonicalAssetId] ??= []).push(entry);
  }

  // T01 · Tropical shallows
  place("coral",  9,"sea-aquarium");
  place("coral", 19,"sand-spit");
  place("coral",-37,"fish-schools");
  place("coral", 64,"underwater-reefs");
  place("pearl", 12,"starfish");
  place("pearl",-29,"shallows");
  place("pearl",-75,"atoll");
  place("borabora", 23,"sharks");
  place("borabora",-34,"lagoon");
  place("borabora", 41,"sun-lounger");
  place("borabora",-58,"inflatables");
  place("borabora",-63,"jumping-dolphins-fish");
  place("borabora", 77,"dolphins");
  place("fiji",-14,"inflatable-boat");
  place("fiji", 24,"fish-schools");
  place("fiji", 42,"balls");
  place("fiji",-64,"sea-urchins");
  place("fiji",-71,"jumping-dolphins");
  place("fiji",-79,"floating-hotel");
  place("maldives",-12,"shower");
  place("maldives", 28,"underwater-floodlights");
  place("maldives",-68,"jellyfish");
  place("maldives", 73,"tourist-submersible");
  place("maldives",-73,"water-skier");

  // T02 · Ice shelves and research equipment
  place("ice",  8,"penguins");
  place("ice", 29,"ice-tunnel");
  place("ice", 77,"ice-calving");
  place("aurora",-32,"glider");
  place("aurora",-79,"glacier");
  place("glacier", 21,"research-vessel");
  place("glacier",-67,"ice-canyon");
  place("glacier", 81,"split-icebergs");
  place("polaris",-12,"ice-labyrinth");
  place("polaris", 69,"snow-cliff");
  place("ushuaia",-14,"penguins");
  place("ushuaia", 36,"icebreaker");
  place("ushuaia", 75,"snow-cliff");

  // T03 · Volcanic reefs
  place("volcano",-32,"underwater-volcano");
  place("volcano", 79,"geyser");
  place("obsidian",-27,"rifts");
  place("obsidian",-56,"mineral-cave");
  place("caldera",-30,"glowing-vault");
  place("caldera",-47,"underwater-geyser");
  place("caldera",-61,"cave-multi-exit");
  place("vanuatu",-24,"sulfur-spring");
  place("vanuatu", 32,"steam");
  place("reunion", 21,"hot-springs");
  place("reunion",-43,"seabed-rendering");
  place("reunion",-68,"rifts");

  // T04 · Working canals
  place("harbor",-26,"gondola");
  place("harbor",-41,"launch");
  place("harbor", 69,"floating-restaurant");
  place("mills", 29,"floating-house");
  place("mills",-58,"drawbridge");
  place("mykonos", 21,"cafe");
  place("mykonos",-64,"shop");
  place("mykonos", 81,"paddle-steamer");
  place("curacao",-22,"liner");
  place("curacao",-23,"floating-shop");
  place("curacao", 87,"floating-house");
  place("lisbon",-35,"cafe");
  place("lisbon",-67,"bank");
  place("lisbon", 82,"gondola");

  // T05 · City circulation
  place("bridges", 11,"pedestrian");
  place("bridges",-27,"road-interchange");
  place("bridges",-84,"traffic-light");
  place("express", 10,"car");
  place("express", 24,"road-sign");
  place("express",-68,"train");
  place("express", 78,"gas-station");
  place("kobe", 18,"parking");
  place("kobe", 23,"truck");
  place("kobe", 46,"traffic-flow");
  place("kobe",-82,"cyclist");
  place("yokohama",-19,"floating-solar-plant");
  place("yokohama", 28,"bus");
  place("yokohama",-46,"billboard");
  place("yokohama",-74,"passenger-ferry");
  place("stockholm",-18,"motorcycle");
  place("stockholm",-42,"parking-garage");
  place("stockholm",-61,"road-end-occluder");
  place("stockholm",-73,"pedestrian");

  // T06 · Inundated streets
  place("delta", 12,"half-sunk-skyscraper");
  place("delta",-15,"sunken-road");
  place("delta",-66,"sunken-cars");
  place("delta", 82,"sunken-traffic-lights");
  place("backwater", 19,"flooded-valley");
  place("backwater", 25,"sunken-blocks");
  place("backwater", 64,"wreck-half-sunk");
  place("backwater",-74,"underwater-piles");
  place("carnival", 16,"sunken-rails");
  place("carnival", 28,"sunken-stadium");
  place("carnival",-73,"skatepark");
  place("carnival", 81,"sunken-amusement-park");
  place("ash", 17,"underwater-pipelines");
  place("ash",-38,"sunken-ship");
  place("ash", 73,"wrecked-liner");
  place("suez",-11,"car-ferry");
  place("suez",-48,"lock");
  place("suez", 72,"anchor-chains");
  place("suez",-87,"underwater-cables");

  // T07 · Headwaters and canopy
  place("mangrove",  6,"airboat");
  place("mangrove", -9,"narrow-strait");
  place("mangrove", 42,"swamp");
  place("mangrove",-64,"flooded-forest");
  place("mangrove", 75,"estuary");
  place("orchid", 13,"giant-lilies");
  place("orchid",-17,"jumping-fish");
  place("orchid",-27,"seaweed");
  place("orchid",-62,"kelp-forest");
  place("roots",-21,"fallen-trunks");
  place("roots",-22,"hanging-roots");
  place("roots",-57,"grass-islets");
  place("roots",-74,"delta-estuary");
  place("samoa", 24,"flooded-forest");
  place("samoa", 35,"plankton");
  place("samoa", 51,"lianas");
  place("samoa", 79,"moss");
  place("zanzibar", 14,"floating-market");
  place("zanzibar",-28,"sponges");
  place("zanzibar",-68,"flat-bottom-boat");

  // T08 · Service fleet, survey and aviation
  place("breaker", 13,"medical-boat");
  place("breaker",-27,"underwater-lab");
  place("breaker",-47,"giant-submarine");
  place("breaker",-68,"aircraft-carrier");
  place("breaker", 81,"helicopter");
  place("watch", 25,"destroyer");
  place("watch",-36,"airplane");
  place("watch",-57,"rescue-helicopter");
  place("watch",-71,"police-boat");
  place("watch", 83,"research-station");
  place("lofoten",-15,"patrol-ship");
  place("lofoten", 28,"decorative-mines");
  place("lofoten",-54,"rescue-ship");
  place("lofoten",-77,"cruiser");
  place("hurghada", 21,"fire-boat");
  place("hurghada", 26,"transparent-tunnel");
  place("hurghada", 43,"airplane-takeoff-landing");
  place("hurghada",-79,"customs-boat");
  place("arenas",-26,"seaplane");
  place("arenas", 69,"sunken-aircraft");
  place("arenas",-76,"landing-ship");

  // T09 · Bulk cargo and cranes
  place("industrial", -9,"tug");
  place("industrial", 43,"barge");
  place("industrial", 69,"port-crane");
  place("industrial", 88,"oil-tanker");
  place("copper", 11,"floating-crane");
  place("copper",-32,"chimney-smoke");
  place("copper", 82,"garbage-platform");
  place("docklands",-21,"container-lift");
  place("docklands",-25,"barge-unloading");
  place("docklands",-48,"sunken-containers");
  place("docklands", 69,"giant-container-ship");
  place("bergen",-18,"sunken-containers");
  place("bergen", 29,"floating-dock");
  place("bergen", 77,"hydrofoil");
  place("stavanger", 23,"gas-carrier");
  place("stavanger", 33,"underwater-pipelines");
  place("stavanger", 82,"hovercraft");

  // T10 · Granite and falls
  place("fjord",-10,"drakkar");
  place("fjord", 72,"cliffs");
  place("beacons",-25,"natural-bridge");
  place("beacons",-53,"terraced-cliffs");
  place("beacons",-61,"searchlights");
  place("beacons",-75,"wreck-capsized");
  place("bear", 24,"rock-labyrinth");
  place("bear",-71,"cascade");
  place("bear",-76,"campervan");
  place("geiranger", 17,"cascade");
  place("geiranger", 41,"route-behind-waterfall");
  place("geiranger",-69,"tv-helicopter");
  place("tromso", 21,"rock-tunnel");
  place("tromso", 84,"ice-canyon");

  // T11 · Desert escarpment
  place("canyon", 17,"sea-stacks");
  place("canyon",79,"rockfall");
  place("dunes", 22,"pyramids");
  place("dunes",-74,"hang-glider");
  place("salt", 23,"salt-lake");
  place("salt", 58,"camera-drone");
  place("fiesta",-24,"parachutist");
  place("fiesta",-79,"fireworks");
  place("fiesta", 82,"powered-hang-glider");
  place("aqaba", 14,"pyramids");
  place("aqaba",-68,"sea-stacks");

  // T12 · Thermal cave systems
  place("fan",-21,"underground-river");
  place("fan", 73,"glowing-vault");
  place("amber",-10,"mud-volcano");
  place("amber", 64,"mineral-terraces");
  place("thunder",-33,"pipe-steam");
  place("thunder", 72,"underwater-cables");
  place("lucia", 23,"cave-multi-exit");
  place("lucia",-44,"air-bubbles");
  place("reykjavik", 13,"hot-springs");
  place("reykjavik", 67,"pipe-steam");

  // T13 · Sea forts and antiquities
  place("rhodes",-24,"temple-ruins");
  place("rhodes", 74,"amphorae");
  place("crete", 23,"ruins");
  place("crete",-78,"wreck-broken");
  place("antigua",-19,"pirate-galleon");
  place("antigua", 34,"coins");
  place("antigua",-78,"skull-rock");
  place("jamaica", 57,"treasure-chests");
  place("jamaica",-68,"carved-wooden-boat");
  place("okinawa", 22,"dragon-boat");
  place("okinawa", 61,"amphorae");
  place("okinawa",-73,"junk");

  // T14 · Terraced gardens
  place("karst",-10,"bamboo");
  place("karst",-68,"dragon-boat");
  place("terraces",-21,"mineral-terraces");
  place("terraces", 61,"statues");
  place("bled", 22,"carved-wooden-boat");
  place("bled", 72,"birds-takeoff-water");
  place("hakone",-23,"bamboo");
  place("hakone", 74,"sulfur-spring");
  place("chiloe", 24,"hanging-roots-lianas");
  place("chiloe", 79,"cascade");

  // T15 · Skyline and civic services
  place("neon",-22,"big-screen");
  place("neon", 69,"nightclub");
  place("neon",-84,"street-lamp");
  place("laser", 24,"crashed-spaceship");
  place("laser",-42,"construction-site");
  place("laser",-65,"hospital");
  place("tokyo", 18,"led-billboard");
  place("tokyo",-54,"road-end-occluder");
  place("tokyo", 72,"police-station");
  place("tokyo",-85,"camera-drone");
  place("jeddah",-16,"tower-crane");
  place("jeddah", 26,"unfinished-highrise");
  place("jeddah",-75,"fire-station");
  place("singapore",-12,"mall");
  place("singapore",-37,"airship");
  place("singapore", 66,"water-restaurant");

  // T16 · Weathered timber and remote camps
  place("pine",-24,"tent");
  place("pine", 79,"campfire");
  place("cedar", 15,"hammock");
  place("cedar",-72,"barbecue");
  place("gust",-25,"wind-turbine-blades");
  place("gust", 64,"wreck-rusty");
  place("valdes",-12,"tourists");
  place("valdes", 72,"human-figure-rig");
  place("mauritius", 27,"moss");
  place("mauritius",-43,"pipe-steam");

  // T17 · Sports and boardwalks
  place("marina", 13,"changing-cabin");
  place("marina",-18,"aquapark");
  place("marina",-36,"inflatable-flamingo");
  place("marina",-64,"ice-cream");
  place("marina", 74,"amusement-rides");
  place("santorini", 15,"towel");
  place("santorini",-29,"tennis");
  place("santorini",-51,"open-stage");
  place("santorini", 66,"swimmers");
  place("santorini", 77,"playground");
  place("barbados",-14,"lifeguard-tower");
  place("barbados", 24,"windsurfer");
  place("barbados", 32,"banana-boat");
  place("barbados", 38,"basketball");
  place("barbados",-71,"floating-park");
  place("barbados", 85,"sand-castle");
  place("tahiti",-22,"floating-pool");
  place("tahiti",-28,"vacationers");
  place("tahiti",-44,"volleyball-net");
  place("tahiti",-52,"surfer");
  place("tahiti",-77,"water-slides");
  place("tahiti", 79,"air-mattress");
  place("monaco", 12,"superyacht-helipad");
  place("monaco",-74,"casino");

  // T18 · Alpine shores
  place("como", -9,"water-bike");
  place("como",-71,"campfire");
  place("lugano", 22,"kayak");
  place("lugano",-72,"cable-car");
  place("garda",-16,"sup");
  place("garda", 79,"tent");
  place("leman", 21,"touring-baidarka");
  place("leman", 45,"motor-yacht");
  place("leman",-69,"birds-takeoff-water");
  place("bariloche", 18,"campervan");
  place("bariloche",-74,"running-animals");

  // T19 · Open sea and water sports
  place("whaling", 18,"trawler");
  place("whaling", 78,"whale");
  place("stadium",-18,"stadium-spectators");
  place("stadium",-22,"football");
  place("spinnaker", 16,"lifeguard");
  place("spinnaker",-23,"beach-bed");
  place("spinnaker", 58,"sailing-yacht");
  place("spinnaker", 74,"parasailer");
  place("regatta", 14,"wind-response");
  place("regatta",-31,"catamaran");
  place("regatta",-71,"trampoline");
  place("dahab", 16,"beach-bar");
  place("dahab", 44,"whirlpool");
  place("dahab",-69,"kitesurfer");

  // T20 · Myths and luminous forests
  place("gulls", 18,"bird-flock");
  place("gulls",-67,"birds-takeoff-water");
  place("moon", 12,"giant-mushrooms");
  place("moon",-71,"anemones");
  place("crown",-22,"poseidon");
  place("crown", 84,"seahorses");
  place("naxos", 16,"statues");
  place("naxos",-68,"ruins");
  place("seychelles", 24,"octopus");
  place("seychelles",-66,"sea-urchins");

  Object.freeze(recipes);
  Object.freeze(sounds);
  for (const list of Object.values(tracks)) Object.freeze(list.sort((a,b)=>a.p-b.p));
  for (const list of Object.values(index)) Object.freeze(list);

  function build(m, entry, lod, seed, world) {
    const recipe=recipes[entry.canonicalAssetId];
    if (!recipe || !lods.includes(lod) || !Number.isFinite(seed))
      throw new Error("Invalid exhibit request " + entry.canonicalAssetId);
    const q=stream(seed), first=m.batch.length, offset=world?.parts?.length??0;
    recipe.builder(m,{lod,world,entry,q,phase:q(0,Math.PI*2)});
    let count=m.batch.length-first;
    const end=world?.parts?.length??0;
    for(let i=offset;i<end;i++) count+=world.parts[i].length;
    if(count<=36) throw new Error("Empty exhibit mesh " + entry.canonicalAssetId);
    return {triangles:count/3, animatedBatches:end-offset};
  }

  // A listener can enter a sector before the renderer. Compile from the
  // race plan, using the same first per-object random sample as build().
  // Weak keys allow a finished race and its cached path closures to expire.
  const sourceLists=new WeakMap();
  function emitters(track) {
    const plan=track.plan;
    let list=sourceLists.get(plan);
    if(list)return list;
    list=[];
    for(const entry of tracks[track.id]??empty) {
      if(!entry.audio)continue;
      const {stableId,canonicalAssetId,radius,audio:{kind,range}}=entry;
      const anchor=plan.anchors.find(v=>v.stableId===stableId);
      if(!anchor)continue;
      const {x,y,z,yaw}=anchor.pose;
      const path=sounds[canonicalAssetId].makePath(stream(anchor.seed)(0,Math.PI*2));
      list.push({stableId,kind,range,x,y,z,c:Math.cos(yaw),s:Math.sin(yaw),
        path,reach2:(range+radius)**2});
    }
    sourceLists.set(plan,list);
    return list;
  }

  // At most one ambient voice. Time is the shared scene clock in seconds,
  // position is in metres, velocity is radial m/s (positive toward the ear).
  // Vessels emit at their local waterline without the short-wave heave.
  function emitter(track,time,listener) {
    if(!track?.plan?.anchors || !Number.isFinite(time) || !Number.isFinite(listener?.x)
      || !Number.isFinite(listener.y) || !Number.isFinite(listener.z))return null;
    let best=null, gain=0, x,y,z,distance;
    for(const source of emitters(track)){
      const dx=listener.x-source.x, dz=listener.z-source.z;
      if(dx*dx+dz*dz>source.reach2)continue;
      const p=source.path(time);
      const u=source.x+source.c*p[0]+source.s*p[2], v=source.y+p[1],
        w=source.z-source.s*p[0]+source.c*p[2];
      const d=Math.hypot(listener.x-u,listener.y-v,listener.z-w);
      if(d>=source.range)continue;
      const k=1-d/source.range, amplitude=k*k*(3-2*k);
      if(amplitude<=gain)continue;
      best=source;gain=amplitude;distance=d;x=u;y=v;z=w;
    }
    if(!best)return null;
    const {path,c,s,stableId,kind,range}=best;
    const a=path(time-.04), b=path(time+.04);
    const u=b[0]-a[0], v=b[1]-a[1], w=b[2]-a[2];
    const closing=(listener.x-x)*(c*u+s*w)+(listener.y-y)*v+(listener.z-z)*(c*w-s*u);
    const velocity=distance>1e-4?closing/(.08*distance):0;
    return {kind,stableId,x,y,z,range,distance,gain,velocity};
  }

  SeaRace.exhibits = Object.freeze({
    forTrack: id => tracks[id] ?? empty, emitter,
    inventory: Object.freeze(index), builders: Object.freeze(Object.keys(recipes)), build,
  });
  // FX uses the same articulated bodies until world.js retires the kit.
  const {moving,person,fish,hull,cabin,mast,wakeRibbon,cargo,car,chute,rig}=kit;
  SeaRace.sceneryKit.exhibitTools=Object.freeze({moving,person,fish,hull,cabin,mast,wakeRibbon,cargo,car,chute,rig});
  delete SeaRace.sceneryKit.exhibits;
})();
