(() => {
  "use strict";
  const { places, sceneryKit } = SeaRace;

  // Each port pairs a quay and its island vegetation with a floating obstacle.
  // The colours, physical dimensions and signed stations belong to the port.
  // The final row sets the inner shore, skyline and landmarks along the lap.
  // prettier-ignore
  const ports = {
    // Эгейское море
    santorini: [
      "terraces", "pearl", "spinnaker", 0x0e4ddf, 0xe5ffd7, 0xd3a869, 1.95, 2.65, [-16,44,-77],
      ["coral", "volcano", [["villas",6],["sail",-22],["mill",42],["lighthouse",-61],["villas",80]]],
    ],
    naxos: [
      "mills", "salt", "pearl", 0x1256d8, 0xeefbdb, 0xccac72, 2.12, 3.29, [17,51,80],
      ["dunes", "harbor", [["mill",9],["wharf",-23],["sail",43],["sail",-64],["wharf",87]]],
    ],
    rhodes: [
      "amber", "terraces", "beacons", 0x165fd1, 0xf7f4df, 0xc5b07b, 2.29, 3.93, [-18,45,83],
      ["harbor", "karst", [["karst",12],["yacht",-24],["villas",44],["villas",-67],["yacht",81]]],
    ],
    mykonos: [
      "marina", "spinnaker", "terraces", 0x1a68ca, 0xffede3, 0xbeb484, 1.95, 3.01, [19,52,-86],
      ["coral", "dunes", [["mill",7],["sail",-25],["wharf",45],["mill",-70],["mill",88]]],
    ],
    crete: [
      "harbor", "fan", "amber", 0x1e71c3, 0xffe6e7, 0xb7b88d, 2.12, 3.65, [-20,46,79],
      ["karst", "canyon", [["karst",10],["lighthouse",-26],["yacht",46],["yacht",-73],["sail",82]]],
    ],
    // Фьорды
    bergen: [
      "pine", "cedar", "whaling", 0xdc692c, 0x414a59, 0x5c8774, 2.29, 3.69, [-21,-53,82],
      ["harbor", "fjord", [["lodge",13],["trawler",-27],["lodge",47],["wharf",-61],["trawler",89]]],
    ],
    geiranger: [
      "fjord", "backwater", "gulls", 0xe56230, 0x3a4e62, 0x60906d, 1.95, 2.77, [22,-47,-85],
      ["pine", "fjord", [["lodge",8],["whale",-28],["icebreaker",48],["plane",-64],["lighthouse",83]]],
    ],
    tromso: [
      "aurora", "glacier", "bear", 0xee5b34, 0x33526b, 0x649966, 2.12, 3.41, [-23,-54,78],
      ["whaling", "ice", [["observatory",11],["icebreaker",-29],["trawler",49],["lodge",-67],["whale",90]]],
    ],
    lofoten: [
      "bear", "aurora", "whaling", 0xf75438, 0x2c5674, 0x68a25f, 2.29, 4.05, [16,-48,81],
      ["ice", "fjord", [["ice",6],["trawler",-30],["lighthouse",50],["whale",-70],["lodge",84]]],
    ],
    stavanger: [
      "breaker", "fjord", "industrial", 0xff4d3c, 0x255a7d, 0x6cab58, 1.95, 3.13, [-17,-55,-84],
      ["pine", "fjord", [["stadium",9],["terminal",-31],["whale",42],["cargo",-73],["icebreaker",91]]],
    ],
    // Карибы
    antigua: [
      "coral", "orchid", "regatta", 0xff8850, 0x0070a6, 0xedd36e, 2.12, 3.17, [-18,49,77],
      ["mangrove", "coral", [["yacht",12],["hut",-32],["lighthouse",43],["sail",-61],["wharf",85]]],
    ],
    barbados: [
      "spinnaker", "coral", "spinnaker", 0xff8c59, 0x00799f, 0xf6cc72, 2.29, 3.81, [19,56,80],
      ["coral", "karst", [["sail",7],["wharf",-33],["yacht",44],["lighthouse",-64],["hut",92]]],
    ],
    jamaica: [
      "mangrove", "delta", "roots", 0xff9062, 0x008298, 0xffc576, 1.95, 2.89, [-20,50,-83],
      ["coral", "pine", [["hut",10],["junk",-22],["wharf",45],["wharf",-67],["sail",86]]],
    ],
    lucia: [
      "volcano", "obsidian", "caldera", 0xf8946b, 0x048b91, 0xffbe7a, 2.12, 3.53, [21,44,86],
      ["karst", "volcano", [["volcano",13],["hut",-23],["hut",46],["sail",-70],["lighthouse",80]]],
    ],
    curacao: [
      "carnival", "terraces", "fiesta", 0xf19874, 0x08948a, 0xffb77e, 2.29, 4.17, [-22,51,79],
      ["dunes", "coral", [["ferris",8],["yacht",-24],["sail",47],["villas",-73],["yacht",87]]],
    ],
    // Альпийские озёра
    como: [
      "terraces", "cedar", "mills", 0xc5273f, 0x4c5343, 0x78a245, 1.95, 2.65, [-23,-45,-82],
      ["pine", "fjord", [["villas",11],["sail",-25],["lodge",48],["plane",-61],["plane",81]]],
    ],
    lugano: [
      "cedar", "pine", "harbor", 0xc93038, 0x554c47, 0x71a64e, 2.12, 3.29, [16,-52,85],
      ["harbor", "pine", [["lodge",6],["villas",-26],["villas",49],["yacht",-64],["sail",88]]],
    ],
    bled: [
      "backwater", "gust", "cedar", 0xcd3931, 0x5e454b, 0x6aaa57, 2.29, 3.93, [-17,-46,78],
      ["pine", "fjord", [["lodge",9],["wharf",-27],["plane",50],["mill",-67],["wharf",82]]],
    ],
    garda: [
      "gust", "fan", "gust", 0xd1422a, 0x673e4f, 0x63ae60, 1.95, 3.01, [18,-53,-81],
      ["harbor", "canyon", [["mill",12],["villas",-28],["sail",42],["sail",-70],["lodge",89]]],
    ],
    leman: [
      "bridges", "backwater", "bridges", 0xd54b23, 0x703753, 0x5cb269, 2.12, 3.65, [-19,-47,84],
      ["pine", "fjord", [["stadium",7],["yacht",-29],["wharf",43],["bleachers",-73],["villas",83]]],
    ],
    // Океания
    borabora: [
      "pearl", "obsidian", "orchid", 0xe2734b, 0xa8551e, 0x83b361, 2.29, 3.69, [-20,54,77],
      ["volcano", "karst", [["hut",10],["sail",-30],["trawler",44],["plane",-61],["sail",90]]],
    ],
    tahiti: [
      "orchid", "karst", "volcano", 0xeb6c4f, 0xa15927, 0x87bc5a, 1.95, 2.77, [21,48,-80],
      ["coral", "volcano", [["volcano",13],["sail",-31],["junk",45],["hut",-64],["plane",84]]],
    ],
    fiji: [
      "roots", "roots", "mangrove", 0xf46553, 0x9a5d30, 0x8bc553, 2.12, 3.41, [-22,55,83],
      ["coral", "karst", [["hut",8],["junk",-32],["sail",46],["yacht",-67],["hut",91]]],
    ],
    samoa: [
      "fan", "mangrove", "fan", 0xfd5e57, 0x936139, 0x8fce4c, 2.29, 4.05, [23,49,86],
      ["mangrove", "volcano", [["karst",11],["hut",-33],["plane",47],["trawler",-70],["trawler",85]]],
    ],
    vanuatu: [
      "caldera", "volcano", "obsidian", 0xff575b, 0x8c6542, 0x93d745, 1.95, 3.13, [-16,56,-79],
      ["mangrove", "volcano", [["volcano",6],["lighthouse",-22],["hut",48],["plane",-73],["junk",92]]],
    ],
    // Япония
    hakone: [
      "cedar", "roots", "pine", 0xd32a10, 0x182759, 0x6fc96d, 2.12, 3.17, [-17,-50,82],
      ["volcano", "fjord", [["lodge",9],["volcano",-23],["yacht",49],["wharf",-61],["trawler",86]]],
    ],
    okinawa: [
      "karst", "pearl", "coral", 0xcc2e19, 0x1c3052, 0x78c271, 2.29, 3.81, [18,-44,85],
      ["karst", "coral", [["karst",12],["junk",-24],["plane",50],["sail",-64],["jet",80]]],
    ],
    kobe: [
      "industrial", "industrial", "docklands", 0xc53222, 0x20394b, 0x81bb75, 1.95, 2.89, [-19,-51,-78],
      ["industrial", "pine", [["stadium",7],["terminal",-25],["trawler",42],["cargo",-67],["wharf",87]]],
    ],
    yokohama: [
      "carnival", "spinnaker", "carnival", 0xbe362b, 0x244244, 0x8ab479, 2.12, 3.53, [20,-45,81],
      ["harbor", "neon", [["ferris",10],["yacht",-26],["jet",43],["jet",-70],["yacht",81]]],
    ],
    tokyo: [
      "neon", "laser", "express", 0xb73a34, 0x284b3d, 0x93ad7d, 2.29, 4.17, [-21,-52,84],
      ["industrial", "neon", [["stadium",13],["halo",-27],["wharf",44],["taxi",-73],["plane",88]]],
    ],
    // Красное море
    aqaba: [
      "canyon", "copper", "canyon", 0xf19936, 0x046f73, 0xedb258, 1.95, 2.65, [-22,46,-77],
      ["dunes", "canyon", [["dunes",8],["sail",-28],["sail",45],["wharf",-61],["villas",82]]],
    ],
    dahab: [
      "dunes", "terraces", "dunes", 0xf5a22f, 0x0d6877, 0xe6b661, 2.12, 3.29, [23,53,80],
      ["coral", "canyon", [["mill",11],["sail",-29],["mill",46],["balloon",-64],["terminal",89]]],
    ],
    hurghada: [
      "salt", "salt", "salt", 0xf9ab28, 0x16617b, 0xdfba6a, 2.29, 3.93, [-16,47,83],
      ["dunes", "dunes", [["villas",6],["yacht",-30],["villas",47],["sail",-67],["yacht",83]]],
    ],
    jeddah: [
      "laser", "neon", "laser", 0xfdb421, 0x1f5a7f, 0xd8be73, 1.95, 3.01, [17,54,-86],
      ["marina", "dunes", [["halo",9],["ferris",-31],["terminal",48],["taxi",-70],["sail",90]]],
    ],
    suez: [
      "docklands", "dunes", "breaker", 0xffbd1a, 0x285383, 0xd1c27c, 2.12, 3.65, [-18,48,79],
      ["canyon", "dunes", [["stadium",12],["cargo",-32],["yacht",49],["terminal",-73],["mill",84]]],
    ],
    // Патагония
    bariloche: [
      "pine", "backwater", "backwater", 0xe8843f, 0x475965, 0x6e7c6f, 2.29, 3.69, [-19,-55,82],
      ["fjord", "pine", [["lodge",7],["sail",-33],["trawler",50],["plane",-61],["whale",91]]],
    ],
    valdes: [
      "whaling", "gulls", "fjord", 0xf17d43, 0x405d6e, 0x728568, 1.95, 2.77, [20,-49,-85],
      ["canyon", "canyon", [["whale",10],["trawler",-22],["lighthouse",42],["lighthouse",-64],["wharf",85]]],
    ],
    chiloe: [
      "delta", "cedar", "delta", 0xfa7647, 0x396177, 0x768e61, 2.12, 3.41, [-21,-56,78],
      ["pine", "fjord", [["wharf",13],["hut",-23],["whale",43],["trawler",-67],["lodge",92]]],
    ],
    arenas: [
      "glacier", "ice", "glacier", 0xff6f4b, 0x326580, 0x7a975a, 2.29, 4.05, [22,-50,81],
      ["whaling", "ice", [["ice",8],["icebreaker",-24],["wharf",44],["whale",-70],["trawler",86]]],
    ],
    ushuaia: [
      "watch", "polaris", "watch", 0xff684f, 0x2b6989, 0x7ea053, 1.95, 3.13, [-23,-44,-84],
      ["fjord", "aurora", [["ice",11],["observatory",-25],["lodge",45],["trawler",-73],["lighthouse",80]]],
    ],
    // Индийский океан
    maldives: [
      "spinnaker", "pearl", "coral", 0xffb52e, 0x00799b, 0xb0e96a, 2.12, 3.17, [-16,51,77],
      ["coral", "harbor", [["hut",6],["yacht",-26],["hut",46],["sail",-61],["villas",87]]],
    ],
    zanzibar: [
      "pearl", "delta", "spinnaker", 0xffb937, 0x008294, 0xb9e26e, 2.29, 3.81, [17,45,80],
      ["dunes", "coral", [["junk",9],["wharf",-27],["yacht",47],["hut",-64],["plane",81]]],
    ],
    seychelles: [
      "fan", "fan", "pearl", 0xffbd40, 0x018b8d, 0xc2db72, 1.95, 2.89, [-18,52,-83],
      ["mangrove", "karst", [["karst",12],["sail",-28],["villas",48],["plane",-67],["sail",88]]],
    ],
    mauritius: [
      "beacons", "orchid", "terraces", 0xf8c149, 0x059486, 0xcbd476, 2.12, 3.53, [19,46,86],
      ["coral", "volcano", [["lighthouse",7],["mill",-29],["plane",49],["villas",-70],["hut",82]]],
    ],
    reunion: [
      "thunder", "caldera", "thunder", 0xf1c552, 0x099d7f, 0xd4cd7a, 2.29, 4.17, [-20,53,79],
      ["canyon", "volcano", [["volcano",10],["hut",-30],["sail",50],["jet",-73],["yacht",89]]],
    ],
    // Кубок столиц
    lisbon: [
      "bridges", "beacons", "regatta", 0xf0b468, 0x34576a, 0x728c4c, 1.95, 2.65, [-21,-47,-82],
      ["dunes", "canyon", [["stadium",13],["villas",-31],["wharf",42],["sail",-61],["lighthouse",83]]],
    ],
    stockholm: [
      "mills", "bear", "mills", 0xf4bd61, 0x3d506e, 0x6b9055, 2.12, 3.29, [22,-54,85],
      ["marina", "pine", [["mill",8],["yacht",-32],["ferris",43],["wharf",-64],["halo",90]]],
    ],
    singapore: [
      "express", "roots", "neon", 0xf8c65a, 0x464972, 0x64945e, 2.29, 3.93, [-23,-48,78],
      ["mangrove", "neon", [["ferris",11],["halo",-33],["lighthouse",44],["taxi",-67],["bleachers",84]]],
    ],
    reykjavik: [
      "polaris", "watch", "polaris", 0xfccf53, 0x4f4276, 0x5d9867, 1.95, 3.01, [16,-55,-81],
      ["volcano", "ice", [["observatory",6],["icebreaker",-22],["halo",45],["whale",-70],["wharf",91]]],
    ],
    monaco: [
      "crown", "carnival", "crown", 0xffd84c, 0x583b7a, 0x569c70, 2.12, 3.65, [-17,-49,84],
      ["neon", "harbor", [["stadium",9],["bleachers",-23],["bleachers",46],["ferris",-73],["ferris",85]]],
    ],
  };

  sceneryKit.destinations = {};
  for (const [id, port] of Object.entries(ports)) {
    const [architecture, reserve, barrier, accent, roof, ground, radius, top, stations, coast] = port;
    places.sites[id] = { architecture, reserve, barrier, accent, roof, ground, radius, top, stations };
    sceneryKit.destinations[id] = coast;
  }
})();
