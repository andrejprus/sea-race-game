"use strict";

// Distances in this table are canonical percentages, heights and offsets are metres.
// A negative station denotes the left bank. The compiler converts to SI once.
// Nothing in the drive loop depends on the order of the calendar.
SeaRace.venues = (() => {
  const regions = {
    T01: [0x17b7ba,0xf6e6bc,0xf26854,"lagoon","palm"],
    T02: [0x145080,0xcceaf6,0xff873f,"pack","crack"],
    T03: [0x263644,0x40373d,0xff6025,"basalt","fumarole"],
    T04: [0x338e84,0xeabf89,0xb43e2b,"canal","bells"],
    T05: [0x24577a,0xa3b6c5,0xf1b435,"viaduct","traffic"],
    T06: [0x376a65,0xa49480,0xde662d,"floodplain","drip"],
    T07: [0x336956,0x224534,0xf9be45,"canopy","cicada"],
    T08: [0x1e475f,0x74878b,0xfec343,"mole","rotor"],
    T09: [0x305263,0x825b44,0xff9b29,"gantry","winch"],
    T10: [0x145964,0x59636c,0xd85d38,"wall","waterfall"],
    T11: [0x349c98,0xdb9852,0x882f27,"dune","sand"],
    T12: [0x102b40,0x48405a,0x67e5d2,"grotto","echo"],
    T13: [0x216486,0xc89b69,0xd44b34,"fort","rigging"],
    T14: [0x317d76,0xd1c7ae,0xb53329,"garden","chime"],
    T15: [0x101a42,0x35385c,0xf454ba,"cantilever","motors"],
    T16: [0x475e56,0x777368,0xaf6134,"ruin","creak"],
    T17: [0x28bcc9,0xf8dfb8,0xeb5761,"strand","crowd"],
    T18: [0x185775,0x728777,0xe7cf89,"terrace","alpine"],
    T19: [0x153e72,0xe8e9db,0xff6944,"offshore","surf"],
    T20: [0x244e77,0x70658c,0xf3c863,"levitating","crystal"],
  };
  const waterIds = "tropical ocean arctic river swamp alpine volcanic industrial desert cave bio neon salt storm glacier city".split(" ");
  const mechanics = "crossflow shoal ferry current lock gust logs falls ice swell geyser waves cannon barge jets jumps tide wake rapids low wind algae fog bridge cargo fragile rotor oil steam slalom vortex pontoon mobile drop bend".split(" ");
  // id, design group, signed fork, rejoin, H01 bank offset, first bend,
  // local building, emblem island, second and third kicker, second cue, HAZ sides.
  // Action set: water / driving problem / passage, A-B-C, ordered scenes, L01 R01 D01 C02.
  // The first five are worked examples of different types of physical crossing.
  const cards = [
    ["delta",6,-39,69,12,-24,20,54,29,86,86,"LRR",
      "river current parking","lotus interchange motorway","trafficLight drain","busStop office zebra semaphore"],
    ["ice",2,-40,64,4,-29,23,53,25,81,81,"LRR",
      "arctic ice tube","floes tunnel shelf","fissure calving","bubbles penguins keel vane"],
    ["mangrove",7,-27,51,8,-17,23,-51,22,78,78,"LRR",
      "river current roots","creeks swamp estuary","airboat crocodile","huts airboat fry heron"],
    ["industrial",9,-38,62,4,-13,22,50,22,76,77,"LRR",
      "industrial barge hoist","drydock cranes tanker","lift containerDrop","tug shed dockGrid tanker"],
    ["caldera",3,42,66,4,18,23,-54,23,76,77,"RLL",
      "volcanic geyser lava","crater cathedral geothermal","lavaBubble cooling","crater chillers cone vents"],
    // T01
    ["coral",1,-44,68,6,-12,23,56,23,79,79,"LRR",
      "tropical shoal reef","spit bowls trench","rays bubbles","shells aquarium yellowfish sloop"],
    ["pearl",1,27,51,8,20,23,57,17,76,77,"RLL",
      "tropical tide shell","rim sand lagoon","openShell diver","banks fishing pearls crescentBeach"],
    ["borabora",1,44,68,9,13,22,-56,24,77,82,"RLL",
      "tropical swell bungalow","bungalows walks reefWindow","sharks catamaran dolphins pod","jetty thatch shoal resort"],
    ["fiji",1,45,69,11,12,22,-57,22,83,81,"RLL",
      "tropical rapids canoe","boatyard hulls fringingReef","sail blueBird","canoes boathouse ridges atoll"],
    ["maldives",1,-32,56,4,12,17,52,17,77,77,"RRL",
      "bio shoal manta","fringingReef domes glass","manta jellyfish","anemones domes suites pool"],
    // T02
    ["aurora",2,40,64,15,21,17,-53,26,82,82,"RLL",
      "arctic waves dishes","pack antenna polynya","dish aurora","aerials radome probe mirror"],
    ["glacier",2,-42,66,18,29,19,54,19,78,80,"RRL",
      "glacier ice station","moraine icebridge lake","gondolas avalanche","moraine sled cabinCable berg"],
    ["polaris",2,48,72,17,-17,22,-50,28,86,86,"LLR",
      "arctic slalom impact","crater dome labyrinth","openDome meteor","radome crater meteorite spires"],
    ["ushuaia",2,-37,61,9,24,20,49,20,81,81,"RRL",
      "arctic wind snow","penguins icedock shelf","penguins slab","penguins signpost bubbles floes"],
    // T03
    ["volcano",3,35,59,40,28,17,-47,17,76,81,"RLL",
      "volcanic geyser vault","cape lavatube boiling","eruption bomb","lava blackSand cracks vents"],
    ["obsidian",3,34,58,14,12,18,-46,18,81,83,"RLL",
      "volcanic swell basalt","blackSand portal lavalake","quench fog","blackSand obsidian glassRidge lava"],
    ["vanuatu",3,45,69,10,18,23,-57,24,85,82,"RLL",
      "volcanic geyser organ","boulders vents meetinghouse","blowholes tremor","huts fumaroles chimneys carving"],
    ["reunion",3,-35,59,17,12,21,47,21,82,82,"RRL",
      "volcanic waves crust","observatory tube cliff","seismometer fracture","seismometer lava thermal cape"],
    // T04
    ["harbor",4,40,64,9,18,22,-51,22,76,77,"RLL",
      "river ferry arcade","roadstead canal square","shutters noon","arcades gondolas bell clock"],
    ["mills",4,-27,51,6,-18,17,55,18,84,83,"LRR",
      "river low wheel","tulips mills lock","windmill flowerBarge","tulips dyke paddles sluice"],
    ["mykonos",4,-28,52,12,-23,18,54,18,77,78,"LRR",
      "tropical gust stucco","balconies windmills market","petals waterTaxi","walls arcades tiles mill"],
    ["curacao",4,30,54,10,12,22,-49,21,85,85,"RLL",
      "river bridge swing","facades pontoons port","tug windows","facades pontoon chain harbor"],
    ["lisbon",4,-42,72,4,-12,19,57,19,78,78,"LRR",
      "river bend aqueduct","arcades tiles harbor","tram shadow","tiles dinghy azulejo ferry"],
    // T05
    ["bridges",5,45,75,11,17,23,-57,23,84,85,"RLL",
      "city bridge leaf","overpass bascule viaduct","raiseBridge train","busRamp suspension cables viaduct"],
    ["express",5,-29,53,13,-24,20,48,20,80,83,"LRR",
      "city jets platform","subway rails overpass","express signal windows","rails station sleepers semaphore"],
    ["kobe",5,-38,62,13,-17,23,50,27,86,86,"LRR",
      "industrial drop spiral","interchange helix square","bus restaurant","busRamp office zebra plaza"],
    ["yokohama",5,32,56,12,14,23,-46,24,84,79,"RLL",
      "ocean current carDeck","wharf canopy roadstead","gangway departures liner","terminal mooring chains liner"],
    ["stockholm",5,28,52,23,23,18,53,18,76,81,"RLL",
      "alpine current clock","courts columns bridges","clock moose","moose mansards piles busRamp"],
    // T06
    ["backwater",6,-37,61,6,-21,22,49,25,80,80,"LRR",
      "swamp algae net","roofs market yard","windowBoat shoal","nets rooftops cobbles square"],
    ["carnival",6,-41,65,10,-26,22,53,22,81,84,"LRR",
      "swamp fragile wheelHub","tickets circus rides","calliope wheel","tickets booth bleachers carousel"],
    ["ash",6,-30,54,14,-12,20,51,20,76,79,"LRR",
      "industrial oil turbine","stacks engineRoom windows","blackout exhaust","pipes gantry valves office"],
    ["suez",6,24,54,13,26,20,56,19,78,87,"RLL",
      "industrial lock drain","cars chamber station","gate carRoof","cars salt asphalt clockHalf"],
    // T07
    ["orchid",7,46,70,7,17,23,-49,23,86,84,"RLL",
      "river algae lilies","garden rootvault pool","orchid butterflies","lilies leaves stems greenhouse"],
    ["roots",7,45,69,10,24,19,-57,19,78,82,"RLL",
      "swamp logs hollow","drownedForest trunk delta","tree monkeys","stumps hammocks fry huts"],
    ["samoa",7,-41,65,9,-12,20,53,20,82,82,"LRR",
      "river vortex temple","breadfruit drums streams","drum curtain shower","grove drum roots cascade"],
    ["zanzibar",7,-34,58,6,-29,19,46,19,79,79,"LRR",
      "tropical cargo bazaar","cloves market mangroves","awnings canoe","cloves store fruit lateen"],
    // T08
    ["breaker",8,33,57,8,26,20,-46,20,80,85,"RLL",
      "arctic pontoon dock","base brokenIce repair","ballast tow","icebreaker dock propeller slip"],
    ["watch",8,-37,61,12,-16,21,49,21,78,82,"LRR",
      "arctic swell hangar","patrol hangar polynya","submarine helicopter","radar submarine cables rotor"],
    ["lofoten",8,27,51,13,12,20,-57,18,83,83,"RLL",
      "ocean wake yard","huts camo piers","openHangar patrol","huts nets lights naval"],
    ["hurghada",8,-43,67,4,12,23,56,26,76,77,"RRL",
      "ocean pontoon drydock","roadstead elevator dock","takeoff liftDown","patrol submarine propeller rotor"],
    ["arenas",8,38,62,4,16,23,-50,26,77,77,"RLL",
      "storm swell wing","hangar planes runway","runway takeoff seaplane","hangar control runway seaplane"],
    // T09
    ["copper",9,-45,75,14,-14,20,57,20,83,83,"LRR",
      "industrial rapids chute","descent mine basin","bucket belt","ore shed oreRail tailings"],
    ["docklands",9,41,65,10,-13,18,-53,18,82,84,"LLR",
      "industrial cargo breach","terminal hold dockwall","forklift tugs","containers tug boxes crane"],
    ["bergen",9,-38,62,8,29,23,50,24,76,79,"RRL",
      "industrial wake warehouse","warehouses slip harbor","launch winch","sheds tug beams crane"],
    ["stavanger",9,-27,51,14,-12,18,57,18,78,80,"LRR",
      "industrial jets rig","cove tugs drill","drill flare","pipes pumps riser platform"],
    // T10
    ["fjord",10,-35,59,24,-24,13,46,29,83,83,"LRR",
      "alpine falls cascade","narrows cascade longships","longship shaft","longship lodge runes shipyard"],
    ["beacons",10,48,72,9,19,22,-57,28,76,85,"RLL",
      "ocean fog headland","mist leads cliff","lighthouse ferry fogbank","beacon horn anchors lighthouse"],
    ["geiranger",10,-24,54,18,26,18,53,17,76,80,"RRL",
      "glacier falls veil","cliff sevenFalls balcony","streams tourBoat","balcony cascade talus ferry"],
    ["tromso",10,-39,63,12,-21,23,51,25,76,80,"LRR",
      "glacier ice prism","sound piers hall","aurora cornice","floes dome keel mirror"],
    ["bear",10,-34,58,11,-12,23,46,23,79,79,"LRR",
      "alpine waves grotto","fir grotto salmon","bear salmon","lodge cedar cobbles cascade"],
    // T11
    ["canyon",11,-25,55,22,19,13,57,17,76,86,"RRL",
      "desert lock spillway","reservoir spill canyon","flood rockfall","gauges hut grates lift"],
    ["dunes",11,-28,52,18,21,18,46,18,80,87,"RRL",
      "desert gust sphinx","oasis sphinxes bowl","sandstorm obelisk","oasis caravan mosaic obelisk"],
    ["salt",11,-31,55,9,-29,18,46,18,85,84,"LRR",
      "salt shoal saltbar","roseLake saltwall silos","salt wash","salt rake crystals silos"],
    ["fiesta",11,-36,60,8,18,22,48,28,78,79,"RRL",
      "desert wind ropes","canyon basin arch","flame balloon","tents balloons basket arch"],
    ["aqaba",11,42,66,16,25,20,-54,20,83,86,"RLL",
      "desert crossflow cistern","portico gorge square","dust star","carving steps mosaic plaza"],
    // T12
    ["fan",12,30,54,10,-29,17,-46,17,83,83,"LLR",
      "cave low ledge","cleft fan skylight","echo crystals","arch mineral threshold well"],
    ["amber",12,39,63,13,-16,23,-51,23,81,80,"LLR",
      "cave slalom mineral","arcade drops rift","drop vein","mineral arch amber rift"],
    ["thunder",12,36,60,12,-16,20,-48,20,80,80,"LLR",
      "storm waves service","fracture coils conduit","discharge turbine","pipes pumps cables sluice"],
    ["lucia",12,-37,61,19,-16,22,49,22,86,86,"LRR",
      "cave rapids cavern","saddle rootHall hotel","lantern bats","saddle roots stems resort"],
    ["reykjavik",12,-28,52,21,14,23,46,23,83,83,"RRL",
      "cave steam pipes","steam organ pool","pipes steam","pool iceDoor nozzles snow"],
    // T13
    ["rhodes",13,48,72,16,14,21,-57,21,83,83,"RLL",
      "ocean slalom moat","fort colossus galleys","torch chain","battlement galley amphora fort"],
    ["crete",13,39,63,9,14,21,-51,21,76,86,"RLL",
      "tropical current labyrinth","columns moat bull","shutter fresco","arcades walls fresco minotaur"],
    ["antigua",13,28,52,12,27,19,-55,19,85,85,"RLL",
      "ocean pontoon cabin","bastion hold treasure","canvas coins","cannons wreck treasure palms"],
    ["jamaica",13,27,51,13,18,19,-57,18,76,81,"RLL",
      "tropical fog powder","warehouse gallery hideout","smoke schooner","barrels cannons chests atoll"],
    ["okinawa",13,-43,67,10,12,23,55,23,81,81,"RRL",
      "tropical bend lion","fireReef court lair","lamp junk","temple reef statue junk"],
    // T14
    ["karst",14,41,65,4,12,23,-53,25,76,77,"RLL",
      "river crossflow paw","bamboo jaws pagoda","gong flock","rafts pavilion disks stairs"],
    ["terraces",14,27,51,8,16,21,-56,18,81,81,"RLL",
      "alpine drop bowls","garden travertine aqueduct","overflow petals","lilies springs tiles aqueduct"],
    ["bled",14,-41,65,8,-13,23,53,28,79,80,"LRR",
      "alpine algae courtyard","lotus bridges reeds","bells swans","lotus church cobbles reeds"],
    ["hakone",14,-43,67,7,-12,22,55,22,77,80,"LRR",
      "river steam torii","sakura gates onsen","blossoms gong","cherry pavilion disks springs"],
    ["chiloe",14,-48,72,6,-18,13,52,29,83,83,"LRR",
      "river slalom stilts","ferns piles steps","basket dinghy","ferns greenBoat pebbles cascade"],
    // T15
    ["neon",15,41,65,20,14,20,-53,20,83,83,"RLL",
      "neon jets metro","screens station plaza","whaleFly blackout","screens taxi lightguide mirror"],
    ["laser",15,-42,66,15,-16,23,54,28,76,82,"LRR",
      "neon rotor prism","beam mirror pylons","prism capsule","screens prism cable helix"],
    ["tokyo",15,-30,54,13,-26,21,56,21,77,85,"LRR",
      "neon mobile display","screens maglev skyway","pixels skyTaxi","taxi screens matrix maglev"],
    ["jeddah",15,-32,56,49,-27,20,49,20,84,84,"LRR",
      "neon drop helix","mole mirror garden","elevator tracing","spheres cascade sponges spiral"],
    ["singapore",15,-41,65,45,-29,16,53,22,77,77,"LRR",
      "neon vortex funnels","trees pillars gulf","bloom airship","funnels domes matrix airship"],
    // T16
    ["pine",16,-36,60,4,16,13,48,28,76,77,"RRL",
      "swamp logs conveyor","inlet logs pines","jam log","logs cart pier sawmill"],
    ["cedar",16,-42,66,9,23,17,54,17,84,82,"RRL",
      "alpine cargo drainage","cedar breach mill","slack spool","cedar reels wire shed"],
    ["gust",16,34,58,14,-16,23,-46,25,78,78,"LLR",
      "storm gust tower","thicket rotors breach","rotor cloth","grove turbine blade dyke"],
    ["valdes",16,-28,52,12,23,18,54,18,80,80,"RRL",
      "ocean tide bones","colony frame cape","seal whale pierFall","seals lookout anchor cape"],
    ["mauritius",16,41,65,11,-17,23,-53,25,85,85,"LLR",
      "swamp waves gears","ochre press aqueduct","press dodo","ochre carts axle dodo"],
    // T17
    ["marina",17,39,63,12,12,21,-52,21,79,79,"RLL",
      "tropical cannon slide","beach slides hotel","waterguns bucketTip","cabins umbrellas checks resort"],
    ["santorini",17,44,68,14,12,20,-56,20,86,86,"RLL",
      "tropical crossflow pool","ferry pools bell","bells gangway","ferry domes mosaic clock"],
    ["barbados",17,-40,64,11,-27,19,52,19,79,79,"LRR",
      "tropical waves stage","promenade stage beach","drums parasail","umbrellas stage streamers beach"],
    ["tahiti",17,36,60,10,-29,18,-48,18,86,82,"LLR",
      "tropical pontoon mask","strand wings cape","fan skyLanterns","cabins huts masks blackSand"],
    ["monaco",17,40,64,4,-12,19,-53,27,78,78,"LLR",
      "city bend roulette","yachts casino boxes","roulette fireworks","superyacht grandstand token boxes"],
    // T18
    ["como",18,28,52,14,-13,22,-52,18,78,81,"LLR",
      "alpine jets fountains","garden loggia promenade","fountain swans","villa pool nozzles plaza"],
    ["lugano",18,-33,57,22,23,19,52,24,78,82,"RRL",
      "alpine low cable","lake station terraces","funicular bell","lodge station cabinCable vineyard"],
    ["garda",18,35,59,9,12,22,-47,22,84,84,"RLL",
      "alpine current castle","wall drawbridge vines","portcullis flock","walls battlement grate vineyard"],
    ["leman",18,-28,52,26,-12,19,47,19,81,81,"LRR",
      "alpine steam mist","roadstead pumps spray","fountain rainbow","jetty pumps nozzles ferry"],
    ["bariloche",18,37,61,22,-29,16,-49,24,82,82,"LLR",
      "alpine jumps ski","chalet landing spit","snow skier","chalet skiPier grooves pines"],
    // T19
    ["whaling",19,-27,51,5,-12,19,-57,19,82,87,"LRR",
      "ocean swell ribs","roadstead ribs openSea","spout whale","research museum shadow mast"],
    ["stadium",19,38,62,14,-12,23,-50,23,78,78,"LLR",
      "storm jumps arena","stands oval undercroft","crowd fireworks breaker","stands jury mooringChain crowd"],
    ["spinnaker",19,-28,52,4,-25,17,-57,17,76,77,"LRR",
      "ocean wake trimaran","fleet offshore masts","spinnaker tack","masts yachts sardines rigging"],
    ["regatta",19,32,56,9,-15,21,-51,19,76,80,"LLR",
      "ocean wake lead","line race calm","flag colors","yachts jury anchor flags"],
    ["dahab",19,32,56,7,-24,18,-46,18,86,86,"LLR",
      "ocean vortex lip","tents sinkhole sea","kite waterspout","tents kites sinkhole funnel"],
    // T20
    ["gulls",20,-35,59,8,-21,23,47,27,76,82,"LRR",
      "bio jumps beak","rocks airIsles nest","flock shadow","eggs nests feathers spires"],
    ["moon",20,-45,69,12,15,23,57,28,79,79,"RRL",
      "bio jumps halo","mushrooms ring mirror","eclipse plankton","mushrooms spires plankton mirror"],
    ["naxos",20,-36,60,8,-18,21,48,27,81,81,"LRR",
      "bio jumps marble","columns rupture disk","columns ray","columns rubble statue disk"],
    ["crown",20,37,61,14,-14,23,-49,25,78,82,"LLR",
      "bio pontoon throne","guards hall arena","throne crown","statues fountains disks crown"],
    ["seychelles",20,48,72,15,12,20,46,29,83,85,"RLL",
      "bio waves shellTiles","granite carapace ocean","turtle runoff","vineRock pavilion shadows atoll"],
  ];
  const byId = Object.create(null);
  // Endpoints leave a clear turn-around channel beyond the two piers.
  const sprint = {canyon:[.02,.956],delta:[.022,.969],caldera:[.017,.971],geiranger:[.024,.963],suez:[.025,.96]};
  const alternating = new Set(["canyon","bridges","carnival","mills","suez"]);
  for (const [id, n, fork, end, gap, bend, building, emblem, r2, r3, cue, sides, action, stages, scenes, shore] of cards) {
    const [water, mechanic, passage] = action.split(" ");
    const region = "T"+String(n).padStart(2,"0");
    const [sea,ground,trim,terrain,sound] = regions[region];
    const zones=stages.split(" "), events=scenes.split(" "), props=shore.split(" ");
    if (byId[id] || !/^[a-z]+$/.test(id) || !waterIds.includes(water) || !mechanics.includes(mechanic) ||
        ![fork,end,gap,bend,building,emblem,r2,r3,cue].every(Number.isInteger) ||
        Math.abs(fork)<20 || end-Math.abs(fork)<19 || end>78 || gap<1 || gap>95 ||
        Math.abs(bend)<8 || Math.abs(bend)>39 || building<7 || building>=Math.abs(fork) ||
        Math.abs(emblem)<35 || Math.abs(emblem)>75 || r2<12 || r2>=Math.abs(fork) ||
        r3<end || r3>=91 || cue<end || cue>=95 ||
        ![water,mechanic,passage,...zones,...events,...props].every(k=>k&&/^[a-zA-Z0-9-]+$/.test(k)) ||
        !/^[LR]{3}$/.test(sides) || zones.length!==3 || new Set(zones).size!==3 ||
        events.length<2 || events.length>4 || new Set(events).size!==events.length || props.length!==4)
      throw Error("Venue data: "+id);
    byId[id]=Object.freeze({id,region,water,mechanic,passage,terrain,sound,sea,ground,trim,
      zones:Object.freeze(zones),events:Object.freeze(events),props:Object.freeze(props),
      split:Math.abs(fork), side:Math.sign(fork), merge:end, gap, bend, building, emblem,
      r2,r3,cue,sides, sprint:!!sprint[id], span:sprint[id]&&Object.freeze(sprint[id]),
      alternating:alternating.has(id),secret:id==="crete"});
  }
  if (cards.length!==100 || Object.keys(regions).length!==20 ||
      Object.keys(regions).some(k=>Object.values(byId).filter(x=>x.region===k).length!==5) ||
      [...alternating,...Object.keys(sprint)].some(id=>!byId[id]) ||
      Object.values(sprint).some(([a,b])=>!(a>0&&a<.09&&b>.91&&b<1)))
    throw Error("Incomplete venue regions or route variants");
  return Object.freeze({get:id=>byId[id],all:Object.freeze(byId),regions:Object.freeze(Object.keys(regions)),
    waterIds:Object.freeze(waterIds), mechanics:Object.freeze(mechanics)});
})();
