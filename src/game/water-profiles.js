"use strict";

// Optical properties of the water body. No wave, current or mass data here.
// The two directions and every difficulty share the same light response.
SeaRace.waterProfiles = (() => {
  const freeze = Object.freeze;
  const rgb = color => [(color >> 16) / 255, (color >> 8 & 255) / 255, (color & 255) / 255];
  const types = Object.create(null);
  function type(id, deep, absorption, scatter, roughness, clarity, caustics, reflection) {
    types[id] = freeze({deep: freeze(rgb(deep)), absorption: freeze(absorption),
      scatter, roughness, clarity, caustics, reflection});
  }
  // RGB extinction per metre, diffuse gain and a response relative to
  // neutral open water. Sediment and dissolved organics absorb more blue.
  type("tropical", 0x014667, [.32,.08,.095], .93, .95,1.14,1.23,.99);
  type("lagoon",   0x00636f, [.28,.065,.09],1.02, .87,1.22,1.30,1);
  type("ocean",    0x032858, [.39,.105,.06], .78,1.04, .99,1.00,1);
  type("northern", 0x0b3347, [.37,.18,.16],  .78,1.09, .90, .85,.99);
  type("baltic",   0x123f4a, [.40,.23,.33],  .82,1.05, .78, .68,.98);
  type("med",      0x073779, [.35,.106,.08], .85, .96,1.12,1.17,1);
  type("alpine",   0x023f52, [.32,.10,.14],  .90, .91,1.08,1.12,1);
  type("forest",   0x113f38, [.36,.24,.49],  .88, .89, .78, .67,.97);
  type("rapids",   0x09464d, [.39,.21,.23],  .95,1.13, .92, .86,.96);
  type("muddy",    0x32473b, [.49,.53,.98], 1.12,1.03, .41, .32,.90);
  type("marsh",    0x213d32, [.42,.38,.84], 1.07, .93, .52, .43,.91);
  type("canal",    0x164554, [.38,.28,.45],  .97, .91, .71, .69,.97);
  type("port",     0x103044, [.47,.33,.41],  .86,1.00, .65, .56,.96);
  type("volcanic", 0x092e39, [.49,.19,.25], 1.05,1.07, .86, .83,.96);
  type("glacial",  0x155570, [.46,.23,.18], 1.13, .92, .85, .82,.99);
  type("storm",    0x0a2e47, [.44,.22,.21],  .90,1.15, .81, .75,.95);
  type("night",    0x081d46, [.40,.16,.11],  .77, .87, .87, .83,1);
  type("sunset",   0x252f54, [.36,.16,.21],  .90, .93, .99, .94,.98);
  type("dawn",     0x1d435b, [.34,.14,.16],  .94, .88,1.03,1.02,.99);
  freeze(types);

  const profiles = Object.create(null);
  // A theme determines the tint of scattered light and the foam response.
  // Local shoal colour and optical distance come from each site. A greater
  // distance models more suspended material in the same column of water.
  function group(theme, tint, foam, rows) {
    const haze = rgb(tint);
    for (const [id,kind,shoal,distance] of rows) {
      const t = types[kind];
      const deep = t.deep.map((v,i) => v*.87 + haze[i]*.13*t.scatter);
      const shallow = rgb(shoal).map((v,i) => v*.91 + haze[i]*.09*t.scatter);
      const absorption = t.absorption.map(v => v*distance);
      const response = [t.roughness, t.clarity/Math.sqrt(distance), t.caustics/distance, t.reflection];
      profiles[id] = freeze({theme,kind,deep:freeze(deep),shallow:freeze(shallow),
        absorption:freeze(absorption),response:freeze(response),foam});
    }
  }
  group("T01",0x199992,1.02,[
    ["coral","tropical",0x0de9c2,.97], ["pearl","lagoon",0x3ee2d6,1.02],
    ["borabora","lagoon",0x28f1d0,.92], ["fiji","tropical",0x00d3d9,1.03],
    ["maldives","lagoon",0x42f6de,.89]
  ]);
  group("T02",0x528da9,1.09,[
    ["ice","glacial",0x71d2e7,1.04], ["aurora","night",0x1ac1ad,.97],
    ["glacier","glacial",0x5cdccd,1.13], ["polaris","glacial",0x70c7dd,.91],
    ["ushuaia","northern",0x3ca6af,1.03]
  ]);
  group("T03",0x366982,1.05,[
    ["volcano","volcanic",0x28a996,1.01], ["obsidian","volcanic",0x1c8492,1.09],
    ["caldera","volcanic",0x36c39c,1.08], ["vanuatu","tropical",0x21c8b3,1.07],
    ["reunion","volcanic",0x1ab3c4,.94]
  ]);
  group("T04",0x4d958c,.95,[
    ["harbor","canal",0x4ab6ae,.96], ["mills","forest",0x53ad8d,1.05],
    ["mykonos","med",0x25c1d9,.95], ["curacao","tropical",0x37dacc,1.02],
    ["lisbon","sunset",0x55aaa9,1.06]
  ]);
  group("T05",0x2a647c,.98,[
    ["bridges","canal",0x3799ac,1.01], ["express","port",0x268eb5,.97],
    ["kobe","port",0x2e9fa8,1.04], ["yokohama","ocean",0x1bacbf,1.11],
    ["stockholm","baltic",0x55a996,1.08]
  ]);
  group("T06",0x5d816a,.93,[
    ["delta","muddy",0x9ea961,1.12], ["backwater","marsh",0x769652,1.08],
    ["carnival","canal",0x4bb694,1.05], ["ash","port",0x507e82,1.16],
    ["suez","port",0x359d9d,.94]
  ]);
  group("T07",0x60904d,.97,[
    ["mangrove","marsh",0x6da762,1.02], ["orchid","muddy",0x99b77a,.92],
    ["roots","marsh",0x719452,1.17], ["samoa","rapids",0x22b69b,.94],
    ["zanzibar","lagoon",0x42e3b2,1.08]
  ]);
  group("T08",0x26596c,1.07,[
    ["breaker","storm",0x378fa1,1.06], ["watch","northern",0x4794aa,.96],
    ["lofoten","northern",0x2ca7b4,.91], ["hurghada","ocean",0x09d6cc,.93],
    ["arenas","storm",0x548f93,1.05]
  ]);
  group("T09",0x486465,.94,[
    ["industrial","port",0x437e81,1.18], ["copper","port",0x538b7d,1.11],
    ["docklands","port",0x399295,1.09], ["bergen","port",0x428da2,1.02],
    ["stavanger","northern",0x389297,1.04]
  ]);
  group("T10",0x387d8b,1.03,[
    ["fjord","northern",0x29b0ac,.98], ["beacons","ocean",0x1da9b3,1.08],
    ["bear","alpine",0x4cc4ba,1.01], ["geiranger","glacial",0x5bd9bc,1.05],
    ["tromso","glacial",0x51b2c1,.98]
  ]);
  group("T11",0x639689,.98,[
    ["canyon","rapids",0x0fc2b3,1.02], ["dunes","lagoon",0x55dbc2,1.12],
    ["salt","lagoon",0x83ead4,.98], ["fiesta","sunset",0x6ab3a4,1.02],
    ["aqaba","ocean",0x10c2d6,.91]
  ]);
  group("T12",0x275674,.93,[
    ["fan","rapids",0x24ada0,1.01], ["amber","canal",0x5aab95,1.11],
    ["thunder","storm",0x408893,1.12], ["lucia","tropical",0x23cdc2,.94],
    ["reykjavik","glacial",0x58b0bf,1.11]
  ]);
  group("T13",0x177c9f,1.04,[
    ["rhodes","med",0x27bfd3,1.01], ["crete","med",0x02d1cc,.93],
    ["antigua","ocean",0x0cd4c9,.97], ["jamaica","tropical",0x21e6b5,1.01],
    ["okinawa","lagoon",0x34e6d9,.95]
  ]);
  group("T14",0x368781,.94,[
    ["karst","rapids",0x14cfb6,.96], ["terraces","dawn",0x57caba,1.03],
    ["bled","alpine",0x34bdab,.95], ["hakone","forest",0x55af90,1.01],
    ["chiloe","rapids",0x48ae98,1.09]
  ]);
  group("T15",0x394e98,.99,[
    ["neon","night",0x2488b9,1.04], ["laser","night",0x3a7cca,1.11],
    ["tokyo","night",0x277d9b,.99], ["jeddah","sunset",0x4d97b0,.92],
    ["singapore","canal",0x3394a8,.95]
  ]);
  group("T16",0x557657,.98,[
    ["pine","forest",0x53a775,1.11], ["cedar","forest",0x47b28a,1.04],
    ["gust","storm",0x448595,.94], ["valdes","ocean",0x2ab3bb,.99],
    ["mauritius","lagoon",0x38d7ae,1.17]
  ]);
  group("T17",0x2c8ab6,1.01,[
    ["marina","tropical",0x09d7c3,1.11], ["santorini","med",0x13b7e0,.91],
    ["barbados","tropical",0x2de9da,.92], ["tahiti","lagoon",0x27dcc0,.98],
    ["monaco","med",0x1db1c8,1.02]
  ]);
  group("T18",0x417b9b,.96,[
    ["como","alpine",0x41b3aa,1.04], ["lugano","alpine",0x46c2b9,.97],
    ["garda","alpine",0x2fc7d1,.96], ["leman","alpine",0x46b1c2,1.08],
    ["bariloche","alpine",0x35b9cf,.91]
  ]);
  group("T19",0x135e97,1.11,[
    ["whaling","northern",0x2994b2,1.02], ["stadium","storm",0x2a93aa,1.03],
    ["spinnaker","ocean",0x13b6d8,.95], ["regatta","ocean",0x1497d0,1.04],
    ["dahab","ocean",0x00c5d1,.89]
  ]);
  group("T20",0x2c77a9,1.02,[
    ["gulls","dawn",0x51c4ce,.99], ["moon","night",0x3cc3bd,.93],
    ["crown","night",0x2aabcd,.98], ["naxos","med",0x21cdd9,.94],
    ["seychelles","lagoon",0x46ebd0,.96]
  ]);
  // Baltic, Ukrainian and Belarusian courses beyond the first 100.
  group("LT-river",0x597c6a,.96,[
    ["vilnius","rapids",0x50ac91,1.14], ["kaunas","forest",0x5ca790,1.09],
    ["panevezys","canal",0x649b7a,1.13], ["alytus","forest",0x68ad82,1.07],
    ["druskininkai","forest",0x48a781,1.03]
  ]);
  group("LT-lake",0x3c8789,1,[
    ["trakai","forest",0x47b498,.98], ["siauliai","forest",0x6da686,1.08],
    ["zarasai","forest",0x44b4a1,.95], ["palanga","baltic",0x5bb1a5,.98],
    ["klaipeda","port",0x4a98a1,1.05]
  ]);
  group("LV-coast",0x426e80,1.03,[
    ["riga","canal",0x50a397,1.09], ["jurmala","baltic",0x60b5a4,1.01],
    ["jelgava","forest",0x60a581,1.12], ["liepaja","baltic",0x449fa6,.97],
    ["ventspils","port",0x438e94,1.07]
  ]);
  group("LV-inland",0x617e67,.97,[
    ["daugavpils","forest",0x66ac8b,1.09], ["rezekne","forest",0x61ac83,1.04],
    ["jekabpils","rapids",0x6aaa91,1.16], ["valmiera","rapids",0x62b797,1.08],
    ["kuldiga","rapids",0x6eb988,1.14]
  ]);
  group("EE-coast",0x367787,1.04,[
    ["tallinn","baltic",0x3899aa,.97], ["parnu","baltic",0x6baf98,1.13],
    ["haapsalu","baltic",0x59ac9d,1.09], ["kuressaare","baltic",0x49b6a5,.95],
    ["paldiski","baltic",0x2d98ad,.93]
  ]);
  group("EE-inland",0x40746d,.96,[
    ["tartu","canal",0x579f8d,1.12], ["viljandi","forest",0x4aaa85,.99],
    ["voru","forest",0x61b199,1.07], ["rakvere","canal",0x4caf9b,1.02],
    ["narva","rapids",0x3bb6aa,1.06]
  ]);
  group("UA-dnipro",0x467c79,1,[
    ["kyiv","forest",0x5da692,1.08], ["cherkasy","forest",0x62b89b,1.03],
    ["kremenchuk","forest",0x5cb698,.99], ["dnipro","canal",0x529e99,1.06],
    ["zaporizhzhia","rapids",0x57b8a4,1.11]
  ]);
  group("UA-basin",0x427b86,1.02,[
    ["kharkiv","canal",0x63ac98,1.17], ["lviv","canal",0x53a29a,1.11],
    ["vinnytsia","rapids",0x5cb29c,1.13], ["mykolaiv","port",0x50a9a0,1.03],
    ["odesa","ocean",0x27b7bc,1.05]
  ]);
  group("BY-north",0x507e66,.96,[
    ["minsk","canal",0x52a892,1.09], ["vitebsk","rapids",0x68a988,1.14],
    ["polotsk","forest",0x5aa688,1.08], ["orsha","rapids",0x5caf95,1.1],
    ["mogilev","forest",0x68aa92,1.02]
  ]);
  group("BY-south",0x668063,.95,[
    ["gomel","forest",0x73ad8b,1.13], ["bobruisk","forest",0x72a07b,1.17],
    ["pinsk","marsh",0x829e68,.94], ["brest","canal",0x67a581,1.08],
    ["grodno","rapids",0x62b899,1.1]
  ]);
  freeze(profiles);

  const neutral = freeze({absorption:freeze([.42,.12,.17]),response:freeze([1,1,1,1]),foam:1});
  function frame(source) {
    const look = profiles[source.track?.id], w = source.weather;
    if (!look || !w?.palette || source.mode === "garage" || source.waterLook) return source;
    // Cloud cover, twilight and the solar spectrum vary continuously in
    // forecasts. Do not select by weather id, which flips mid-transition.
    const night = +w.night || 0;
    const power = (1 - .30*(w.clouds || 0) - .56*night - .10*(+w.storm || 0));
    const palette = w.palette.slice(), light = palette[3];
    // A site may already supply a local colour under a bridge or in a cave.
    // Preserve that lighting by allowing only a small share of open water.
    const share = (source.optics ? .23 : .83) - .15*night;
    const tint = (pigment,ambient) => pigment.map((v,i) =>
      ambient[i]*(1-share) + v*power*(.67+.33*light[i])*share);
    palette[4] = tint(look.deep, palette[4]);
    palette[5] = tint(look.shallow, palette[5]);
    return {...source,waterLook:look,weather:{...w,palette}};
  }
  return freeze({types,profiles,neutral,frame});
})();
