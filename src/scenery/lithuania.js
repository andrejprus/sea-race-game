(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
  const { M, pine, botany: { grove, tree, reeds, bloom, crag } } = kit;
  const yellow = 0xffc42c, chalk = 0xfff7de;

  // Shoreline, landmark colours, obstacle envelope and the five sightings
  // along each lap. Signed stations select opposite banks in both directions.
  const ports = {
    vilnius: [
      [yellow, 0x99381f, 0x799a46, 2.01, 3.2, [17,-46,79]],
      ["harbor", "pine", [["balloon",7],["wharf",-21],["villas",44],["mill",-69],["balloon",83]]],
      ["pillar", .79, "shelf", 0xa58463, 0x579739],
    ],
    kaunas: [
      [0x67e4d8, 0x226866, 0x94af52, 2.16, 3.54, [-18,52,-86]],
      ["harbor", "harbor", [["wharf",6],["mill",-27],["villas",41],["sail",-60],["taxi",90]]],
      ["sail", .73, "roots", 0xc5ac86, 0x537b37],
    ],
    panevezys: [
      [0xff7530, 0x773736, 0x789550, 2.17, 2.91, [21,-42,-84]],
      ["industrial", "pine", [["lodge",7],["terminal",-24],["wharf",47],["mill",-70],["trawler",86]]],
      ["dock", .69, "shelf", 0x877666, 0x326753],
    ],
    alytus: [
      [chalk, 0x489c96, 0x53865c, 2.22, 3.18, [-16,-49,88]],
      ["pine", "pine", [["lodge",-9],["wharf",22],["balloon",-43],["lodge",67],["hut",-89]]],
      ["timber", 1.21, "roots", 0x7d7e63, 0x14613a],
    ],
    druskininkai: [
      [0x67df40, 0x15725b, 0x64865a, 2.05, 3.76, [19,53,-80]],
      ["pine", "harbor", [["hut",9],["lodge",-29],["ferris",45],["lodge",-68],["wharf",81]]],
      ["grove", 1.06, "fang", 0x878e72, 0x19563e],
    ],
    trakai: [
      [0xff6435, 0x9f2421, 0x69a648, 2.03, 3.68, [-17,48,82]],
      ["pine", "pine", [["sail",6],["lodge",-26],["wharf",48],["sail",-61],["lodge",87]]],
      ["timber", .82, "shelf", 0x917455, 0x387039],
    ],
    siauliai: [
      [yellow, 0xa86519, 0xb39646, 2.25, 3.1, [20,-52,-83]],
      ["harbor", "pine", [["balloon",-8],["stadium",21],["mill",-40],["wharf",64],["bleachers",-85]]],
      ["arena", .66, "fan", 0xc9a96f, 0x6f9328],
    ],
    zarasai: [
      [0x65dfff, 0x335889, 0x93c5db, 2.08, 3.37, [-19,44,86]],
      ["pine", "ice", [["lodge",8],["ice",-27],["observatory",42],["lodge",-71],["wharf",88]]],
      ["crystal", .95, "shards", 0xa2bac3, 0x2a6672],
    ],
    palanga: [
      [0xffab1c, 0xb85a16, 0xd9bf82, 2.29, 2.94, [16,49,-83]],
      ["dunes", "pine", [["sail",-6],["lighthouse",26],["wharf",-41],["ferris",63],["sail",-84]]],
      ["sail", .72, "shelf", 0xdbc799, 0x73893b],
    ],
    klaipeda: [
      [0x39e3fd, 0x962d27, 0x72836c, 2.21, 3.66, [-22,-50,81]],
      ["harbor", "industrial", [["lighthouse",6],["cargo",-25],["wharf",49],["sail",-62],["terminal",86]]],
      ["dock", .78, "basalt", 0x7f8486, 0x426e5b],
    ],
  };
  for (const [id, [site, destination, coast]] of Object.entries(ports)) {
    const [accent, roof, ground, radius, top, stations] = site;
    const [gate, relief, reef, stone, foliage] = coast;
    SeaRace.places.sites[id] = { accent, roof, ground, radius, top, stations };
    kit.destinations[id] = destination;
    const skyline = id === "palanga" ? ["dunes", [4, 11]] : ["pine", [5, 15]];
    SeaRace.coasts.styles[id] = { gate, relief, reef, stone, foliage, skyline };
  }

  SeaRace.places.sites.palanga.waterLevel = 0;
  SeaRace.places.sites.alytus.waterLevel = 0;
  SeaRace.places.sites.klaipeda.waterLevel = -.92;

  Object.assign(kit.architecture, {
    vilnius(m, style, world, q) {
      kit.shore.gediminas(m, q);
    },
    // The white town hall spire at the confluence.
    kaunas(m) { kit.shore.townHall(m); },
    panevezys(m, style, world, q) {
      kit.shore.station(m,q);
      kit.shore.train(world,m);
    },
    alytus(m, style, world, q) { kit.shore.roseBridge(world,m,q); },
    druskininkai(m, style, world) { kit.shore.ropeway(world,m); },
    trakai(m, style, world, q) { kit.shore.trakaiFort(m,q); },
    // The solar clock, with a gilded archer at the head of the gnomon.
    siauliai(m) { kit.shore.siauliaiGnomon(m); },
    zarasai(m, style, world, q) { kit.shore.zarasaiPlatform(m,q); },
    palanga(m, style, world, q) { kit.shore.palangaPier(world,m,q); },
    klaipeda(m, style, world) { kit.shore.meridianas(world,m); },
  });

  // Shorter silhouettes at the water's edge keep the route readable.
  Object.assign(kit.reserves, {
    vilnius(m,s,q) {
      grove(m,q,5,(f,i)=>tree(f,q(6,9),q(2,4),i%2?0xd3692b:0xecaa27,q));
      crag(m,4,4,0x9b6246);
    },
    kaunas(m,s,q) { kit.shore.park(m,q); },
    panevezys(m,s,q) {
      kit.shore.reeds(m,q,22,2.17);
      kit.shore.coach(m,s.roof);
    },
    alytus(m,s,q) {
      grove(m,q,9,(f,i)=>kit.shore.whiteRose(f.at(0,2.3,0),i?1.7:3.3,false));
    },
    druskininkai(m,s,q) {
      grove(m,q,6,(f,i)=>pine(f,q(9,17),q,i===0));
      reeds(m,q,12,2,0x94b932);
    },
    trakai(m,s,q,i) {
      reeds(m,q,17,3.4,0xc58339);
      if (i%2) kit.shore.trakaiMark(m);
      else grove(m,q,4,f=>tree(f,6,3.5,0x69a236,q));
    },
    siauliai(m,s,q) {
      grove(m,q,9,f=>bloom(f,q(3,6),2,yellow,9));
    },
    zarasai(m,s,q) {
      grove(m,q,5,f=>pine(f,q(7,14),q,true));
      crag(m,3,4,0xccf5ff,1,M.ice);
    },
    palanga(m,s,q) {
      reeds(m,q,24,2.4,0xeacf93);
      grove(m,q,5,f=>crag(f,2.2,q(2,5),0xff9618,.7,M.paint),5);
    },
    klaipeda(m,s,q) {
      grove(m,q,6,f=>crag(f,3,q(3,5),0x756964));
      kit.shore.beacon(m);
    },
  });

  Object.assign(kit.fittings.barriers, {
    vilnius(m) { kit.shore.towerMark(m); },
    kaunas(m) { kit.shore.kaunasTower(m); },
    panevezys(m) { kit.shore.railWheel(m); },
    alytus(m) { kit.shore.roseCrest(m); },
    druskininkai(m) { kit.shore.gondola(m); },
    trakai(m) { kit.shore.trakaiMark(m); },
    siauliai(m) { kit.shore.siauliaiMark(m); },
    zarasai(m) { kit.shore.zarasaiMark(m); },
    palanga(m) { kit.shore.palangaMark(m); },
    klaipeda(m) { kit.shore.anchorMark(m); },
  });

  Object.assign(kit.emblems.models, {
    vilnius(s) { kit.shore.towerMark(s.m); },
    kaunas(s) { kit.shore.kaunasTower(s.m); },
    panevezys(s) { kit.shore.railWheel(s.m); },
    alytus(s) { kit.shore.roseCrest(s.m); },
    druskininkai(s) { kit.shore.gondola(s.m); },
    trakai(s) { kit.shore.trakaiMark(s.m); },
    siauliai(s) { kit.shore.siauliaiMark(s.m); },
    zarasai(s) { kit.shore.zarasaiMark(s.m); },
    palanga(s) { kit.shore.palangaMark(s.m); },
    klaipeda(s) { kit.shore.sailMark(s.m); },
  });
})();
