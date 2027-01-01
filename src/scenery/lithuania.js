(() => {
  "use strict";
  const kit = SeaRace.sceneryKit;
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
    vilnius(m) { kit.shore.towerMark(m); },
    kaunas(m) { kit.shore.kaunasTower(m); },
    panevezys(m) { kit.shore.railWheel(m); },
    alytus(m) { kit.shore.roseCrest(m); },
    druskininkai(m) { kit.shore.gondola(m); },
    trakai(m) { kit.shore.trakaiMark(m); },
    siauliai(m) { kit.shore.siauliaiMark(m); },
    zarasai(m) { kit.shore.zarasaiMark(m); },
    palanga(m) { kit.shore.palangaMark(m); },
    klaipeda(m) { kit.shore.sailMark(m); },
  });
})();
