"use strict";

// Only the selected course is synthesized. The two regional textures drift
// against each other. Four different spot sources mark the approach, main
// reach, alternative reach and exit. The order follows the physical shore,
// so the approach and exit exchange places in reverse. Each sound is named
// by its exciter and dominant frequency (Hz). For the episodes, @ denotes
// the corresponding fraction of the animated action, on the 120 Hz clock.
// @catapult resolves to the release on the actual launch rail.
SeaRace.soundscape = (() => {
  const { clamp } = SeaRace.math;
  const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
  const regions = {
    // diffuse bed, nearby details, outdoor reflection gain, first return (s)
    palm:      ["surf:356",    "leaves:2890",     .01, .061],
    crack:     ["wind:337",    "ice:1160",        .12, .080],
    fumarole:  ["rumble:82",   "steam:1920",      .03, .043],
    bells:     ["slap:520",    "bell:413",        .05, .047],
    traffic:   ["traffic:172", "rails:440",       .05, .046],
    drip:      ["creak:328",   "drip:1470",       .06, .063],
    cicada:    ["insect:3240", "call:1680",       .02, .051],
    rotor:     ["rotor:97",    "horn:127",        .01, .062],
    winch:     ["winch:246",   "steel:364",       .06, .074],
    waterfall: ["falls:843",   "wind:286",        .11, .131],
    sand:      ["wind:363",    "grit:2630",       .03, .064],
    echo:      ["gurgle:283",  "drip:822",        .16, .035],
    rigging:   ["rope:658",    "canvas:412",      .02, .061],
    chime:     ["bamboo:453",  "chime:1482",      .03, .04],
    motors:    ["motor:171",   "electric:537",    .04, .052],
    creak:     ["wind:489",    "creak:191",       .03, .068],
    crowd:     ["crowd:840",   "jet:1260",        .02, .055],
    alpine:    ["wind:550",    "call:795",        .13, .154],
    surf:      ["surf:175",    "cable:541",       .01, .082],
    crystal:   ["rumble:94",   "crystal:993",     .11, .092],
  };
  const places = {
    // First object, approach / main / side / exit, then named episode cues.
    delta: ["L01","relay:768 traffic:201 fan:154 motor:287",{
      trafficLight:"relay:1230@.135", drain:"winch:194@.02 falls:428@.18"}],
    ice: ["R01","seal:525 ice:829 drip:1053 cable:781",{
      fissure:"ice:1360@.037 stone:261@.143 slap:386@.40", calving:"rumble:94@.08 ice:621@.235 surf:218@.33"}],
    mangrove: ["R01","rotor:138 leaves:1860 wood:460 call:1185",{
      airboat:"propeller:122@.03 wing:940@.19", crocodile:"slap:717@.26 gurgle:297@.37"}],
    industrial: ["L01","diesel:109 ratchet:871 cable:435 horn:92",{
      lift:"winch:359@.01 steel:360@.41667", containerDrop:"chain:771@.04 steel:242@.4241 slap:328@.43 steel:211@.74"}],
    caldera: ["R01","fan:231 rumble:133 gurgle:219 steam:2441",{
      lavaBubble:"gurgle:173@.013 boom:91@.31 fire:1512@.40", cooling:"fan:249@.017 steam:2190@.141"}],
    // T01 • reef lip, oyster banks, stilt houses, canoe sheds, glass lagoon
    coral: ["L01","slap:640 gurgle:421 drip:1231 cable:529",{
      rays:"surf:488@.04 gurgle:247@.17", bubbles:"gurgle:814 gurgle:1294@.07"}],
    pearl: ["R01","rope:398 creak:354 slap:285 gull:1313",{
      openShell:"creak:651@.031 slap:558@.187 chime:1276@.4", diver:"slap:929@.14 gurgle:535@.22"}],
    borabora: ["L01","wood:279 crowd:863 bamboo:491 call:1942",{
      sharks:"gurgle:207@.11 surf:252@.14", catamaran:"rope:574@.01 canvas:395@.22",
      dolphins:"slap:403@.22 slap:621@.44", pod:"gurgle:415@.16 dolphin:2790@.46 slap:789@.54"}],
    fiji: ["R01","call:1983 canvas:359 rope:613 surf:427",{
      sail:"rope:716@.02 canvas:437@.22", blueBird:"wing:1464@.24 call:2396@.39"}],
    maldives: ["R01","gurgle:767 electric:352 whale:203 jet:890",{
      manta:"surf:184@.19 whale:235@.37", jellyfish:"gurgle:983@.04 crystal:1431@.32"}],
    // T02 • aerials, cable drums, steel dome, polar colony
    aurora: ["L01","cable:644 motor:172 relay:853 wind:821",{
      dish:"winch:328@.03 turbine:470@.23", aurora:"electric:248@.04 wind:651@.362"}],
    glacier: ["R01","chain:406 cable:698 slap:291 ice:722",{
      gondolas:"cable:456@.04 ratchet:572@.41", avalanche:"rumble:64 ice:735@.21 surf:230@.61"}],
    polaris: ["L01","fan:202 winch:316 crystal:2131 creak:741",{
      openDome:"winch:195@.015 steel:249@.39", meteor:"turbine:242 boom:115@.29 stone:399@.49"}],
    ushuaia: ["L01","gull:887 diesel:71 ice:525 slap:358",{
      penguins:"gull:1299@.038 slap:485@.195 slap:608@.437", slab:"ice:898 slap:326@.24 surf:340@.354"}],
    // T03 • active vents, quenching lava, basalt pipes, seismometer
    volcano: ["L01","fire:1147 boom:88 wind:276 jet:1624",{
      eruption:"rumble:64@.02 boom:83@.41 fire:1101@.29", bomb:"wind:410@.05 boom:117@.443 slap:481@.443 steam:1750@.45"}],
    obsidian: ["R01","grit:2552 crystal:1373 slap:411 gurgle:217",{
      quench:"ice:1822 steam:2314@.129 steam:1868@.258", fog:"steam:1369@.04 wind:340@.19"}],
    vanuatu: ["R01","jet:1210 cable:475 steam:1451 wood:338",{
      blowholes:"spout:976@.241 spout:1743@.312 spout:1119@.383 spout:1523@.454 spout:886@.525 spout:1390@.596",
      tremor:"rumble:112@.14 stone:320@.25"}],
    reunion: ["L01","ratchet:1103 fire:1789 stone:418 surf:271",{
      seismometer:"relay:989@.04 ratchet:1984@.142 rumble:104@.04", fracture:"ice:896 fire:1966@.09 stone:634@.18"}],
    // T04 • canal markets, water wheels, shutters, moorings, tramway
    harbor: ["R01","slap:394 crowd:1058 wood:294 bell:666",{
      shutters:"wood:469 creak:439@.054 wood:411@.108", noon:"relay:616@.246 bell:254@.28 bell:251@.65"}],
    mills: ["R01","drip:541 wood:153 creak:492 falls:687",{
      windmill:"creak:372@.067 ratchet:241@.45", flowerBarge:"diesel:110@.048 slap:499@.5"}],
    mykonos: ["R01","leaves:2549 canvas:493 wind:345 creak:196",{
      petals:"leaves:3567", waterTaxi:"motor:197@.061 slap:783@.48"}],
    curacao: ["R01","chain:690 winch:182 steel:391 diesel:238",{
      tug:"diesel:126@.087 horn:236@.285 slap:537@.5", windows:"relay:807 relay:678@.377"}],
    lisbon: ["L01","crowd:967 rails:408 drip:1731 horn:172",{
      tram:"rails:329@.043 bell:850@.113 bell:828@.479", shadow:"traffic:208@.122"}],
    // T05 • bascule bridge, passing express, elevated road, liner, belfry
    bridges: ["L01","motor:319 chain:517 winch:265 traffic:118",{
      raiseBridge:"winch:361@.076 steel:296@.57", train:"rails:204@.04 whistle:1070@.186 wind:434@.5"}],
    express: ["L01","rails:544 electric:613 jet:877 relay:663",{
      express:"rails:480 wind:1116@.315 steam:2741@.8", signal:"relay:1575@.043 relay:1292@.194", windows:"electric:642"}],
    kobe: ["L01","diesel:142 wind:665 traffic:278 crowd:640",{
      bus:"diesel:154@.036 steam:1402@.5", restaurant:"motor:208@.04 crowd:916@.37"}],
    yokohama: ["R01","rope:379 cable:751 rumble:91 horn:105",{
      gangway:"chain:621@.083 relay:642@.511 steel:363@.613", departures:"relay:898 ratchet:1853@.077 relay:1206@.231",
      liner:"horn:86@.02 diesel:71@.02 steam:1380@.061"}],
    stockholm: ["R01","gull:1270 bell:349 slap:658 motor:290",{
      clock:"ratchet:824 bell:618@.246", moose:"leaves:1727@.026 hoof:146@.026 bellow:233@.46"}],
    // T06 • drowned alleys, carousel, turbine hall and lock
    backwater: ["L01","rope:476 call:1482 gurgle:336 wood:438",{
      windowBoat:"creak:228@.014 slap:560@.06", shoal:"gurgle:1493@.11 gurgle:871@.31 slap:1078@.42"}],
    carnival: ["R01","ratchet:627 creak:177 steel:427 chime:831",{
      calliope:"steam:1479 relay:436@.08 whistle:975@.16", wheel:"creak:268 slap:514@.05 chain:538@.14 slap:526@.23"}],
    ash: ["L01","steam:2089 turbine:181 rumble:93 fan:230",{
      blackout:"relay:483 relay:436@.037 relay:456@.074 arc:2762@.12", exhaust:"relay:775@.037 jet:1469@.067 steam:2339@.163"}],
    suez: ["L01","steel:321 winch:96 drip:976 ratchet:1296",{
      gate:"chain:507@.461 winch:235@.461 steel:314@.89", carRoof:"gurgle:543@.036 steel:371@.42 slap:689@.42"}],
    // T07 • lily pool, treetop walk, hollow trunks and floating market
    orchid: ["R01","leaves:2417 drip:1610 gurgle:557 insect:2709",{
      orchid:"leaves:2136@.04 drip:1076@.54", butterflies:"wing:1637@.05 insect:4230@.174"}],
    roots: ["L01","wood:287 monkey:966 creak:161 leaves:1831",{
      tree:"creak:207 wood:121@.067 slap:507@.443 gurgle:382@.506", monkeys:"leaves:1569@.01 monkey:854@.12"}],
    samoa: ["R01","drum:127 wind:439 bamboo:529 falls:498",{
      drum:"log:92@.152 log:92@.335 log:92@.518 log:92@.701 log:92@.884",
      curtain:"falls:629@.06 slap:361@.29", shower:"grit:3102@.019 surf:815@.29"}],
    zanzibar: ["R01","crowd:943 canvas:402 rope:469 slap:527",{
      awnings:"rope:601 canvas:304@.06 canvas:393@.12", canoe:"wood:351@.067 slap:497@.229 wood:234@.78"}],
    // T08 • working docks, patrol hangars, aircraft lift and runway
    breaker: ["L01","ice:642 diesel:86 chain:620 winch:166",{
      ballast:"steam:1369@.039 falls:752@.21 slap:458@.43", tow:"diesel:104@.027 rope:457@.071"}],
    watch: ["L01","servo:803 rumble:109 gurgle:332 rotor:155",{
      submarine:"gurgle:321@.031 surf:305@.117 slap:704@.25", helicopter:"rotor:193@.02 wind:708@.56"}],
    lofoten: ["R01","rope:392 motor:164 steel:329 diesel:118",{
      openHangar:"winch:204@.026 chain:457@.09 steel:295@.417", patrol:"motor:244@.03 slap:848@.239"}],
    hurghada: ["R01","slap:417 turbine:312 winch:392 steel:312",{
      takeoff:"turbine:438@.018 steel:497@catapult wind:612@.51", liftDown:"motor:145@.035 steel:412@.417"}],
    arenas: ["L01","fan:166 cable:682 propeller:189 gull:1393",{
      runway:"relay:1309 relay:762@.082 relay:994@.164", takeoff:"propeller:151@.016 propeller:182@.065 wind:447@.58",
      seaplane:"propeller:219@.012 slap:463@.543 surf:216@.545"}],
    // T09 • ore chute, broken container hull, slipway and drill rig
    copper: ["L01","stone:467 motor:135 steel:474 grit:1098",{
      bucket:"winch:172 steel:341@.573 stone:583@.66", belt:"motor:204@.033 ratchet:620@.168"}],
    docklands: ["R01","leaves:1614 creak:475 chain:854 cable:768",{
      forklift:"motor:309@.019 relay:1295@.51 steel:296@.921", tugs:"diesel:116@.04 horn:161@.344"}],
    bergen: ["L01","wood:316 steel:258 wind:682 winch:124",{
      launch:"creak:211 surf:384@.247 slap:294@.417", winch:"winch:294 ratchet:603@.227"}],
    stavanger: ["R01","motor:209 turbine:85 jet:1934 fire:727",{
      drill:"ratchet:426@.087 winch:497@.087 steam:951@.121", flare:"boom:135@.056 fire:1306@.087"}],
    // T10 • granite bridge, fog signals, rapids, seven falls, glass arch
    fjord: ["L01","wood:193 wind:283 falls:590 rope:847",{
      longship:"creak:169@.012 slap:573@.06 canvas:370@.266 slap:573@.31 slap:573@.56 slap:573@.81", shaft:"jet:2384@.087"}],
    beacons: ["R01","horn:149 relay:621 surf:317 gull:1755",{
      lighthouse:"relay:1178 relay:870@.038 relay:702@.076 horn:263@.149", ferry:"diesel:130@.043 horn:103@.21", fogbank:"wind:417"}],
    bear: ["R01","leaves:2256 slap:584 drip:989 falls:694",{
      bear:"grit:652@.031 grunt:145@.27", salmon:"gurgle:433@.034 slap:822@.474 slap:864@.614 slap:809@.754"}],
    geiranger: ["R01","falls:628 jet:1224 gurgle:482 diesel:93",{
      streams:"falls:843@.085 boom:163@.431", tourBoat:"diesel:163 horn:283@.42"}],
    tromso: ["L01","ice:632 cable:308 crystal:711 wind:590",{
      aurora:"wind:633@.072 crystal:1184@.26", cornice:"grit:874@.071 ice:512@.09 stone:196@.161 slap:339@.34"}],
    // T11 • dam, desert edge, salt pans, burners and sandstone
    canyon: ["L01","relay:512 falls:384 chain:942 winch:297",{
      flood:"steel:305@.023 falls:445@.084 surf:263@.237", rockfall:"grit:304@.018 stone:427@.192 slap:328@.388 slap:431@.575 slap:384@.763"}],
    dunes: ["L01","leaves:3104 wind:233 grit:1467 rumble:97",{
      sandstorm:"wind:751@.022 grit:2408@.13", obelisk:"grit:1532@.066 stone:479@.138"}],
    salt: ["R01","grit:2786 ice:1637 crystal:2022 motor:121",{
      salt:"grit:3250@.052 ice:2361@.11 slap:841@.479 slap:547@.589", wash:"surf:749@.026 slap:1246@.321"}],
    fiesta: ["R01","fire:1047 rope:365 cable:604 wind:704",{
      flame:"burner:198@.052 burner:181@.179 burner:152@.306 burner:241@.433 burner:257@.56",
      balloon:"rope:618@.069 burner:221@.082 canvas:548@.317"}],
    aqaba: ["R01","stone:514 grit:1817 gurgle:658 crowd:773",{
      dust:"wind:879@.03 grit:3426@.174", star:"stone:307@.04 chime:1005@.313"}],
    // T12 • mineral galleries, underground dynamo, thermal pipes
    fan: ["R01","stone:338 wind:624 slap:349 call:896",{
      echo:"echo:572@.139", crystals:"crystal:2198"}],
    amber: ["L01","drip:2117 crystal:879 wind:627 rumble:174",{
      drop:"drip:964@.419 slap:974@.419", vein:"crystal:1402 electric:157@.162"}],
    thunder: ["R01","motor:154 electric:121 turbine:482 falls:611",{
      discharge:"arc:2014@.171 boom:97@.192", turbine:"relay:342@.37 turbine:585@.37"}],
    lucia: ["R01","leaves:2426 creak:701 wing:925 crowd:729",{
      lantern:"chain:672 fire:951@.114", bats:"wing:2107@.024 call:3529@.146"}],
    reykjavik: ["L01","gurgle:958 cable:913 steam:2485 wind:772",{
      pipes:"valve:1125 valve:978@.156 valve:913@.312 whistle:212@.312 valve:1025@.468 valve:1109@.624",
      steam:"steam:1763@.03 valve:2114@.156 valve:2584@.282"}],
    // T13 • fire watch, hidden stone door, broken hold, cannon and junk
    rhodes: ["R01","slap:655 fire:1459 stone:441 chain:683",{
      torch:"burner:245@.038 burner:151@.169 burner:231@.30 fire:938@.038", chain:"chain:914@.089 slap:343@.442"}],
    crete: ["L01","drip:932 falls:518 wind:436 rumble:173",{
      shutter:"stone:344@.041 grit:928@.167", fresco:"falls:1274@.127 slap:426@.148 drip:1763@.538"}],
    antigua: ["R01","wood:268 rope:491 creak:304 leaves:2340",{
      canvas:"canvas:552@.038 rope:549@.131 canvas:639@.272",
      coins:"creak:328@.037 coins:1924@.23 slap:807@.521"}],
    jamaica: ["R01","steel:254 boom:123 drip:1395 surf:502",{
      smoke:"fire:2660@.034 wind:525@.261", schooner:"wood:269@.071 canvas:523@.073"}],
    okinawa: ["L01","bamboo:586 wind:418 fire:1604 rope:717",{
      lamp:"fire:1121@.081", junk:"rope:579@.169 canvas:742@.239 wood:636@.656"}],
    // T14 • bamboo rafts, travertine bowls, garden bells, torii, stilt houses
    karst: ["L01","wood:447 falls:728 wind:318 chime:1519",{
      gong:"gong:189@.169", flock:"wing:1558@.11 call:1826@.296"}],
    terraces: ["R01","drip:1134 jet:1147 gurgle:302 slap:782",{
      overflow:"gurgle:509@.114 surf:612@.304 slap:507@.641", petals:"leaves:2898@.113 wing:1951@.266"}],
    bled: ["L01","call:2118 bell:391 slap:796 insect:3859",{
      bells:"bell:564@.138 bell:548@.439 bell:564@.727", swans:"swan:583@.17 slap:734@.337"}],
    hakone: ["L01","leaves:2679 chime:912 wood:221 steam:1645",{
      blossoms:"leaves:3409@.069 wind:643@.132 steam:1325@.04", gong:"gong:214@.544"}],
    chiloe: ["R01","rope:426 wood:271 creak:352 falls:406",{
      basket:"rope:886@.04 bamboo:276@.466", dinghy:"slap:549@.083 wood:129@.163"}],
    // T15 • holograms, acceleration chamber, maglev, water lift, wind funnels
    neon: ["R01","turbine:241 whale:262 rails:412 crowd:1076",{
      whaleFly:"whale:336@.31 wind:871@.204", blackout:"arc:3751@.055 relay:1962@.127 electric:326@.23"}],
    laser: ["L01","electric:726 turbine:488 crystal:1503 cable:1057",{
      prism:"electric:977@.048 crystal:2030@.311", capsule:"turbine:526@.031 wind:1012@.138 valve:1667@.5"}],
    tokyo: ["L01","induction:292 electric:865 relay:1214 rails:671",{
      pixels:"arc:4430@.083 relay:373@.083 electric:166@.113 crystal:1628@.296",
      skyTaxi:"turbine:621@.029 induction:382@.133 wind:721@.16"}],
    jeddah: ["R01","falls:735 cable:742 jet:1595 electric:257",{
      elevator:"electric:341@.12 relay:1374@.71", tracing:"turbine:768@.04 chime:1895@.228"}],
    singapore: ["L01","wind:845 motor:204 gurgle:588 propeller:171",{
      bloom:"relay:782@.27 leaves:2504@.27 motor:197@.175", airship:"propeller:105@.079 cable:531@.155"}],
    // T16 • sawmill, cable yard, idle rotors, seal colony, broken press
    pine: ["R01","ratchet:305 wood:199 creak:253 wind:523",{
      jam:"creak:367@.061 wood:216@.339 slap:381@.364", log:"wood:137@.14 creak:321@.319 slap:439@.696"}],
    cedar: ["R01","cable:491 rope:704 falls:776 motor:103",{
      slack:"cable:342@.081 creak:265@.34", spool:"falls:495@.016 ratchet:218@.25 slap:411@.269 wood:316@.65"}],
    gust: ["R01","motor:91 cable:315 wind:873 slap:449",{
      rotor:"wind:141@.029 rotor:143@.156 steel:301@.39", cloth:"canvas:641@.257 wind:1098@.058"}],
    valdes: ["L01","seal:328 steel:163 wood:186 gull:1467",{
      seal:"seal:254@.063 slap:429@.442", whale:"whale:139@.024 surf:347@.223 slap:471@.334 spout:1352@.361",
      pierFall:"wood:194@.154 wood:257@.295 wood:181@.445 steel:185@.379 slap:429@.379 slap:551@.52 slap:386@.67"}],
    mauritius: ["R01","wood:184 ratchet:181 gurgle:476 call:782",{
      press:"creak:254@.093 ratchet:311@.145 wood:157@.227 wood:166@.633", dodo:"leaves:2713@.093 call:478@.27"}],
    // T17 • waterpark, ferry landing, floating stage, festival, casino wheel
    marina: ["R01","canvas:870 falls:991 jet:1838 chime:1307",{
      waterguns:"spout:3174@.149 spout:1678@.281 spout:2345@.413 slap:886@.379 slap:934@.511 slap:803@.643",
      bucketTip:"creak:475@.143 wood:508@.295 falls:569@.296 slap:784@.49"}],
    santorini: ["L01","horn:187 bell:581 slap:753 ratchet:1004",{
      bells:"bell:437@.115 bell:428@.448 bell:437@.781", gangway:"chain:884@.17 winch:279@.17 steel:247@.63"}],
    barbados: ["R01","crowd:1111 drum:164 creak:273 surf:366",{
      drums:"log:127@.043 log:127@.143 log:127@.243 log:127@.343 log:127@.443 log:127@.543 log:127@.643 log:127@.743 log:127@.843 log:127@.943",
      parasail:"rope:351@.46 canvas:677@.62"}],
    tahiti: ["R01","bamboo:348 wood:676 canvas:547 rumble:182",{
      fan:"bamboo:728@.081 canvas:745@.144", skyLanterns:"fire:1586 wind:517@.185"}],
    monaco: ["L01","diesel:174 ratchet:497 steel:432 crowd:794",{
      roulette:"ratchet:1845@.018 steel:1061@.78", fireworks:"rocket:148@.23 rocket:99@.45 rocket:137@.67 rocket:179@.814"}],
    // T18 • tiered fountains, funicular, castle wall, pumps, ski jump
    como: ["R01","jet:1014 falls:669 drip:1738 crowd:996",{
      fountain:"spout:991@.07 spout:1432@.154 spout:1962@.238 spout:1535@.322 spout:1751@.406 spout:1909@.49 spout:1297@.574 slap:874@.29 slap:693@.633",
      swans:"swan:697@.053 wing:1012@.18 slap:609@.23"}],
    lugano: ["R01","ratchet:356 motor:311 cable:896 call:1388",{
      funicular:"winch:215@.029 cable:683@.178 steel:316@.326 ratchet:510@.5 steel:347@.674",
      bell:"bell:1038@.213 bell:1041@.41"}],
    garda: ["R01","stone:353 wind:223 chain:963 leaves:1735",{
      portcullis:"chain:531@.07 slap:627@.134 steel:178@.614", flock:"wing:1053@.074 call:1372@.121"}],
    leman: ["R01","motor:132 jet:2295 steam:2598 horn:158",{
      fountain:"jet:3075@.015 falls:673@.076 spout:1307@.455 slap:478@.455", rainbow:"steam:1563@.151 drip:2362@.183"}],
    bariloche: ["R01","wood:567 cable:1014 grit:2237 wind:684",{
      snow:"grit:1186@.032 rumble:144@.249 slap:416@.8 slap:604@.92", skier:"wind:863@.293 grit:1831@.43 slap:567@.869"}],
    // T19 • whale skeleton, open-sea arena, trimaran, start line and kites
    whaling: ["L01","sonar:425 chain:293 whale:178 rope:734",{
      spout:"jet:1873@.089 spout:2437@.478", whale:"whale:154@.088 slap:319@.211 slap:326@.542 surf:196@.542"}],
    stadium: ["L01","crowd:870 horn:207 steel:336 creak:585",{
      crowd:"crowd:1224@.034 whistle:1337@.349", fireworks:"rocket:93@.226 rocket:141@.512 rocket:167@.733",
      breaker:"rumble:176@.037 surf:276@.241 slap:398@.469"}],
    spinnaker: ["L01","rope:875 creak:229 slap:713 cable:359",{
      spinnaker:"rope:754@.048 canvas:685@.239", tack:"slap:580@.384 canvas:308@.426 rope:689@.68"}],
    regatta: ["R01","relay:1476 rope:487 canvas:330 slap:475",{
      flag:"canvas:608@.041 horn:218@.193", colors:"motor:368@.027 steam:1137@.18"}],
    dahab: ["R01","canvas:991 wind:785 gurgle:234 surf:358",{
      kite:"wind:1054@.096 canvas:617@.495", waterspout:"rumble:138@.028 jet:1674@.43 slap:596@.66"}],
    // T20 • flying nest, eclipse, marble arch, palace, living island
    gulls: ["R01","gull:1108 wind:634 wing:1059 call:1785",{
      flock:"gull:1531@.017 wing:1415@.268", shadow:"wind:362@.247 rumble:67@.291"}],
    moon: ["L01","gurgle:675 electric:172 wind:502 crystal:1705",{
      eclipse:"rumble:73@.051 electric:458@.493", plankton:"gurgle:744@.077 chime:2286@.24"}],
    naxos: ["R01","stone:289 surf:278 drip:1734 chime:1246",{
      columns:"stone:204@.049 rumble:132@.161 steel:278@.589", ray:"crystal:2194@.249 wind:1973@.206"}],
    crown: ["R01","jet:1992 gong:290 chain:688 crowd:1173",{
      throne:"rumble:109@.132 steel:194@.669", crown:"chime:1846@.459 crystal:905@.234"}],
    seychelles: ["L01","leaves:1981 rumble:115 gurgle:461 surf:403",{
      turtle:"stone:191@.018 rumble:104@.23", runoff:"falls:439@.045 slap:683@.344"}],
  };

  // Named routes in the moving collection already provide world position,
  // radial velocity and a smooth range roll-off. The contact actors are
  // separate. They can coincide with a passing aircraft without silencing it.
  const movers = {
    rails:"rails:329", winch:"winch:454", jet:"turbine:365", rotor:"rotor:124",
    propeller:"propeller:146", flock:"gull:1172", diesel:"diesel:89", surf:"falls:681",
    ferry:"diesel:106", barge:"diesel:74", gondola:"slap:481", floe:"ice:417",
    timber:"wood:193", trunk:"wood:212", container:"steel:213", rockfall:"grit:825",
    basket:"bamboo:643", spool:"ratchet:406", tyre:"slap:391",
  };
  // Encounter filters. Centre frequency, Q and level at the source.
  const materials = {
    jet:[2620,1.3,.52], vent:[1460,.85,.58], mist:[2170,1.35,.34],
    flow:[529,.78,.26], tide:[385,.52,.27], lock:[319,.6,.44], swell:[202,.75,.37],
    surge:[325,.61,.41], wave:[608,1.4,.29], swirl:[267,.44,.49], wake:[871,.64,.27],
    foam:[1990,.7,.25], chop:[1630,.73,.24], curtain:[924,.61,.48], gust:[552,2,.37],
    weed:[2286,1.4,.26], shelf:[1167,.84,.27], floe:[1273,4,.34], oil:[235,1.65,.21],
  };

  // Mono source material, generated directly into a small AudioBuffer. A
  // resonant impulse, a noisy exciter and a swept partial cover very different
  // materials. The low sample rate is confined to distant environmental SFX.
  const rate = 16000, tau = Math.PI * 2;
  const sine = Float32Array.from({length:16384},(_,i)=>Math.sin(tau*i/16384));

  // Keep the sample loop free of allocations, transcendental functions and
  // closures. The lookup table is shared by every track (64 KiB).
  function write(samples, index, n, count, rise, step, sweep, gain, q, mod, seed) {
    const edge = Math.max(1, n*rise), up=1/edge, down=1/(n-edge);
    const a = q ? Math.sin(step) / (2*q) : 0;
    const b = a / (1+a), r = 2*Math.cos(step)/(1+a), s = (a-1)/(a+1);
    if (q) gain *= Math.sqrt(1.5 / b);
    let u=0, v=0, x1=0, x2=0, phase=0;
    step *= 16384/tau;
    sweep *= 16384/tau;
    for (let i=0; i<count; ++i) {
      const env = i<edge ? i*up : (n-i)*down;
      let sample;
      if (q) {
        seed = Math.imul(seed,1664525)+1013904223|0;
        const x = seed/2147483648;
        sample = b*(x-x2) + r*u + s*v;
        v=u; u=sample; x2=x1; x1=x;
      } else {
        phase += step + sweep*i;
        sample = sine[phase & 16383];
      }
      const amplitude = mod ? .62 + .38 * sine[(i*mod) & 16383] : 1;
      samples[index++] += gain * sample * env * env * amplitude;
      if (index === samples.length) index=0;
    }
  }

  function synth(ctx, description, seed, seconds, loop) {
    const length = Math.round(rate * seconds);
    const buffer = ctx.createBuffer(1, length, rate), data = buffer.getChannelData(0);
    const random = SeaRace.math.random(seed);
    const between = (lo,hi) => lo + random() * (hi-lo);

    // Noise goes through a constant-peak biquad. Its bandwidth compensation
    // keeps narrow whistles audible beside broad bursts of spray. The final
    // two envelope segments and wrapped tails prevent a seam at the loop.
    function layer(at, duration, level, hz, endHz, rise, q, flutter = 0) {
      if (!(duration > 0) || hz > rate*.46 || endHz > rate*.46) return;
      const n = Math.round(duration * rate);
      let offset = Math.round(at * rate);
      if (loop) offset %= length;
      const count = loop ? n : Math.min(n, length-offset);
      const f = tau * hz / rate, df = tau * (endHz-hz) / (rate*n);
      write(data,offset,n,count,rise,f,df,level,q,flutter*16384/rate,random()*4294967296|0);
    }
    const tone = (at,d,v,f,to=f,attack=.026,mod) => layer(at,d,v,f,to,attack,0,mod);
    const band = (at,d,v,f,q=.8,attack=.16,mod) => layer(at,d,v,f,f,attack,q,mod);

    let targetRms=.21;
    for (const token of description.split(" ")) {
      const [voice, phase] = token.split("@"), [kind, frequency] = voice.split(":");
      const f = Number(frequency), start = Number(phase ?? 0) * seconds;
      const span = seconds - start;
      if (!(f >= 25 && f <= 6100 && start >= 0 && span > .06)) throw Error("Invalid source " + token);

      // A looping bed overlaps in two unequal gusts. A spot event instead
      // starts at its animation phase and ends before the recording's tail.
      function bed(fn) {
        if (loop) {
          fn(0,span*.86,1);
          fn(span*.487,span*.796,.87);
        } else fn(start,span,1);
      }
      function grains(n, width, fn) {
        for (let j=0; j<n; ++j) {
          const t = start + (j ? width * (j+between(-.3,.3))/n : 0);
          fn(t,between(.48,1),j);
        }
      }
      // Unlike mechanical teeth, loose droplets and fragments come in
      // irregular groups. Keep the first strike on the animation timeline.
      function scatter(n, width, fn) {
        fn(start,1,0);
        for (let j=1; j<n; ++j) fn(start+width*random(),between(.15,.83),j);
      }
      function ring(at,v,length,modes,spread=1) {
        for (let i=0; i<modes.length; i++) {
          const h = modes[i] * f * spread;
          tone(at,length/(1+i*.36),v/(1+i*.73),h,h*(1-.001*i));
        }
      }
      switch (kind) {
        case "wind":
        case "cable":
          bed((t,d,v) => {
            band(t,d,v,f,kind==="wind" ? 1.8 : 13,.42);
            band(t,d,.45*v,f*2.7,.75,.38);
            if (kind==="cable") tone(t,d,.25*v,f*.89,f*1.08,.54,4.7);
          });
          break;
        case "surf":
        case "falls":
        case "jet":
        case "steam":
          bed((t,d,v) => {
            const jet = kind==="jet", white = kind==="steam", crest = kind==="surf";
            const swell = loop ? .45 : white ? .07 : .16;
            band(t,d,v,f,jet ? 2 : .58,swell,jet ? 15.6 : 0);
            band(t+d*.088,d*.81,v*.61,crest ? f*5.2 : f*.41,.68,swell);
            if (!white) band(t,d,.42*v,124,.95,swell);
          });
          break;
        case "spout": {
          // A short pressure pulse crests at the visible jet, followed by
          // a lower throat resonance and a late, wider sheet of spray.
          const off=Math.min(.09,start);
          band(start-off,.64,1,f,1.14,off/.64,24);
          band(start,.39,.62,f*.18,.89,.037);
          band(start+.19,.69,.43,f*1.86,.52,.33);
          break;
        }
        case "valve":
        case "burner": {
          // A mechanical click, abrupt gas release and a longer jet. The
          // firing windows follow each balloon basket or geothermal valve.
          const fire=kind==="burner", d=seconds*(fire?.393:.329);
          band(start,.08,.51,1802,2.4,.01);
          band(start,d,1,f,fire?.73:1.75,fire?.09:.35,fire?15.7:0);
          band(start+.015,d*.86,.64,fire?1441:389,.71,.37);
          if (fire) tone(start,.31,.89,198,54,.09);
          break;
        }
        case "echo": {
          // A rock enters the pool. The three lit walls return progressively
          // darker copies of the very same transient, in addition to the
          // short reflections that apply to every vehicle in a tunnel.
          const duration=seconds*.038, first=Math.round(start*rate);
          band(start,duration,.98,f,.67,.13);
          band(start,duration*.87,.69,144,1.8,.07);
          band(start+.021,duration*.73,.57,f*3.9,.68,.35);
          tone(start+.016,.118,.79,178,73,.14);
          for(let i=0;i<12;i++){
            const at=start+between(.03,.132), h=between(387,1620);
            tone(at,.068,.37,h,1.6*h,.11);
            band(at,.075,.36,h*1.41,.7,.25);
          }
          for(let j=0;j<3;j++){
            let low=0;
            const delay=Math.round((.04+.174*j)*length);
            for(let i=first;i<first+duration*rate;i++){
              low+=(data[i]-low)*(.72-.17*j);
              data[i+delay]+=low*(.76-.16*j);
            }
          }
          band(start+.156,1.12,.26,f*2.7,.76,.32);
          scatter(32,1.37,(t,v)=>{
            const h=between(617,2590);
            tone(t+.143,.076,.26*v,h,1.27*h,.23);
          });
          break;
        }
        case "slap":
          if (loop) bed((t,d,v)=>band(t,d,.4*v,f*.69,.75,.44));
          scatter(loop?7:4,loop?span:.43,(t,v) => {
            const d=between(.39,.91), h=f*between(.56,1.3);
            band(t,d,.89*v,h,.7,loop?.17:.048);
            band(t+.035,d*1.1,.61*v,h*3.1,.71,.31);
            band(t,d*.77,.69*v,141,.94,.062);
            for(let k=0;k<14;++k){
              const p=t+between(.035,d*.65),q=between(534,2784);
              tone(p,between(.026,.11),v*between(.08,.31),q,q*1.13,.061);
              band(p,.055,.18*v,q*2,.94,.1);
            }
          });
          break;
        case "drip":
        case "gurgle": {
          const drip=kind==="drip", width=loop?span:Math.min(span,1.16);
          if (!drip) bed((t,d,v)=>band(t,d,.54*v,f*.72,.98,.29,5.1));
          scatter(drip?7:loop?84:34,width,(t,v) => {
            const h=f*between(.65,drip?1.26:2.33), d=drip?.11:between(.024,.092);
            tone(t,d,v,h,h*(drip?1.32:1.16),.037);
            band(t,.06,.5*v,h*1.6,2.4,.052);
            if (drip) {
              tone(t+.018,.078,.37*v,h*.61,h*.92);
              band(t+.027,.33,.31*v,h*.69,7.2,.09);
            }
          });
          break;
        }
        case "grit":
        case "leaves":
        case "fire": {
          const leaf=kind==="leaves", flame=kind==="fire";
          bed((t,d,v) => {
            band(t,d,.55*v,f,.84,.42,leaf?1.1:3.2);
            band(t,d,.42*v,f*(flame?.23:.52),1.3,.51);
          });
          scatter(leaf?9:7,span,(t,v) => {
            const length=between(.17,.61), h=f*between(.41,1.68);
            band(t,length,.48*v,h,.96,.46);
            for(let i=0;i<16;++i){
              const p=t+length*random();
              band(p,between(.009,leaf?.087:.048),v*between(.13,.41),h*between(.64,1.73),1.4,.087);
              if (flame&&i%3===0) tone(p,.04,.45*v,187,78);
            }
          });
          break;
        }
        case "ice":
          scatter(9,loop ? span : Math.min(1.09,span),(t,v,i) => {
            const h = f*between(.59,1.43);
            band(t,.089,v,3107,1.2,.027);
            band(t,.23,.69*v,h*1.7,.91,.057);
            tone(t+.011,.136,.27*v,h,h*.48,.029);
            for(let k=0;k<5;++k){
              const p=t+between(.004,.118), q=h*between(1.14,3.8);
              band(p,.037,.58*v,q,1.6,.049);
              tone(p,.17,.18*v,q,q*.978);
            }
            if (i%2===0) {
              band(t,.65,.82*v,137,1.25,.04);
              band(t+.067,.59,.61*v,h*.59,.72,.03);
            }
          });
          break;
        case "rocket": {
          // A short paper-shell burst and the individual dying sparks.
          const d=Math.min(1.47,span);
          band(start,d,.94,f,1.14,.011);
          band(start,d*.72,.57,f*2.7,.76,.048);
          tone(start,.38,1.21,f*1.36,f*.38,.026);
          band(start,.144,.86,1273,.58,.023);
          for(let i=0;i<41;i++){
            const delay=between(.06,d*.88);
            band(start+delay,between(.021,.164),between(.24,.68)*(1-delay/d),
              between(831,4176),.82,.043);
          }
          break;
        }
        case "rumble":
        case "boom":
          bed((t,d,v) => {
            const burst = kind==="boom", attack = burst ? .013 : .37;
            band(t,d,v,f,1.13,attack);
            band(t,d*.91,.72*v,f*2.7,1.19,attack+.045);
            if (burst) {
              tone(t,.46,1.53*v,137,43);
              band(t,.51,.91*v,1403,.52,.022);
            } else tone(t,d,v*.43,f,f*.86,.31,5.3);
          });
          break;
        case "stone":
          grains(15,loop ? span : 1.33,(t,v) => {
            band(t,.58,v,f*between(.5,1.67),.87,.037);
            tone(t,.24,.63*v,140*v,39,.047);
            band(t,.17,.5*v,f*5,.82,.08);
          });
          break;
        case "log":
          // A single external mallet impact on a hollow log.
          band(start,.089,.67,2117,1.3,.014);
          band(start,.53,1,f,5.4,.032);
          tone(start,.31,.79,1.26*f,.79*f,.036);
          band(start+.04,.29,.49,2.38*f,4.7,.062);
          break;
        case "wood":
        case "bamboo":
        case "drum":
          scatter(kind==="drum"?2:6,loop ? span : .63,(t,v) => {
            const h=f*between(.95,1.09);
            tone(t,.246,.82*v,h*1.04,h*.982);
            tone(t,.149,.49*v,h*2.43);
            band(t,.33,.71*v,h*.69,2.1,.031);
            band(t,.072,.69*v,h*4.68,.78);
            if(kind==="bamboo"){
              const hit=t+between(.046,.13);
              tone(hit,.19,.39*v,1.19*h);
              band(hit,.176,.51*v,2.98*h,3.7,.053);
            }
          });
          break;
        case "coins":
          scatter(32,seconds*.38,(t,v)=>{
            const pitch=between(.77,1.42), bounce=between(.044,.144);
            ring(t,v,.151,[1,1.823,2.733],pitch);
            ring(t+bounce,.48*v,.093,[1,1.823,2.733],pitch);
            band(t,.046,v*.61,2971,1.38,.014);
          });
          break;
        case "steel":
        case "chain":
        case "ratchet":
        case "relay": {
          const steel=kind==="steel", relay=kind==="relay", chain=kind==="chain";
          const times = steel ? loop?3:1 : relay ? 2 : chain ? 12 : 27;
          const dt = steel ? 1.3 : relay ? .086 : chain ? .26 : .13;
          grains(times,loop ? span*.83 : relay ? .135 : chain ? .86 : 1.81,(t,v) => {
            band(t,.056,.85*v,2341,.8,.019);
            ring(t,v,dt,[1,1.643,2.911,4.513],chain?between(.89,1.47):steel&&loop?between(.81,1.05):1);
            if (steel) {
              band(t,.56,.72,129,.63,.057);
              band(t+.011,.23,.75*v,2194,1.2,.042);
              band(t+.076,.65,.34*v,f*2.7,3.9,.115);
            }
          });
          break;
        }
        case "bell":
        case "gong":
        case "chime":
        case "crystal": {
          const large = kind==="bell" || kind==="gong";
          if(!large&&loop)targetRms=.13;
          const modes = kind==="gong" ? [1,1.44,2.407,2.786,3.911] : [1,1.98,2.371,3.02,4.187];
          grains(large?1:6,loop ? span : 1.47,(t,v) => {
            const scale=large?1:between(.94,1.36);
            ring(t,v,large?3.73:1.94,modes,scale);
            tone(t,2.92,v*.45,f*scale+2.6);
            band(t,.059,v*.27,2433,.76);
          });
          break;
        }
        case "creak":
        case "rope":
          grains(4,loop ? span : 1.72,(t,v,j) => {
            const h = j%2 ? f*1.12 : f*.65;
            const buzz = kind==="rope"?32:19;
            tone(t,.63,v,h,h*1.52,.24,buzz);
            band(t,.83,.8*v,h*1.8,4.6,.19,buzz);
            band(t,.42,.41*v,3432,.91,.26,buzz);
          });
          break;
        case "canvas":
        case "wing":
          grains(kind==="wing"?18:8,loop ? span : 1.94,(t,v) => {
            band(t,.166,.67*v,f,.84,.46);
            band(t+.038,.139,.56*v,f*3,.86,.31);
            if (kind==="canvas") tone(t+.04,.126,.49*v,139,62);
          });
          break;
        case "traffic":
        case "rails":
          bed((t,d,v) => {
            band(t,d,v,f,.7,.37);
            band(t,d,.77*v,f*2,.68,.44);
            tone(t,d,.48*v,f*1.34,f*.77,.36,9.3);
            if (kind==="rails") {
              tone(t,d,.3*v,1658,1211,.32,17);
              for (let j=0; j<12; ++j) band(t+j*d/12,.086,.74*v,361,1.4,.1);
            }
          });
          break;
        case "sonar":
          // A hydrophone ping through the research vessel's hull.
          bed((t,d,v)=>band(t,d,.25*v,143,.71,.41));
          for(const [t,v] of [[.27,1],[.62,.48],[1.23,.23]]){
            tone(t,.72,v,f,f*.937,.023);
            band(t,.26,v*.33,f*2,4.7,.065);
          }
          break;
        case "servo":
          // Rotation and two detents in the patrol radar's azimuth drive.
          bed((t,d,v)=>band(t,d,.28*v,f*.22,4.4,.45,21.3));
          grains(2,span,(t,v)=>{
            tone(t,1.13,.53*v,f*.8,f,.15,31);
            band(t,1.31,v,f,11.3,.17,36);
            band(t+1.16,.128,.94*v,287,.72,.036);
            band(t+1.226,.074,.34*v,1803,.87,.017);
          });
          break;
        case "induction":
          // The field whine of an electric cab follows a rising drive
          // frequency. A shorter, higher partial breaks up on overrun.
          grains(2,span,(t,v)=>{
            const d=between(1.37,2.26);
            tone(t,d,.76*v,f*.38,f*1.46,.65,19.1);
            tone(t,d,.44*v,f*.74,f*2.9,.44,29);
            band(t,d,.69*v,f*3.4,.73,.64);
            band(t+d*.59,.37,.45*v,f*6.8,4.9,.13,39);
          });
          break;
        case "fan":
          bed((t,d,v)=>{
            band(t,d,v,f*3.1,.69,.34,31);
            band(t,d,v*.7,f*1.32,2.1,.26);
            tone(t,d,.41*v,f*.85,f*.91,.39,15.5);
          });
          break;
        case "electric":
          bed((t,d,v)=>{
            // Transformer noise with an irregular contact rattle.
            band(t,d,v,f,6.1,.33,49.8);
            tone(t,d,.53*v,100,100.34,.34);
            tone(t,d,.25*v,f*1.95,f*1.98,.37);
          });
          scatter(8,span,(t,v)=>band(t,.144,v*.38,3187,1.17,.029));
          break;
        case "motor":
        case "rotor":
        case "propeller":
        case "diesel":
        case "winch":
        case "turbine": {
          const rotor=kind==="rotor", gear=kind==="winch", exhaust=kind==="diesel";
          const air=kind==="turbine";
          const beat = rotor ? 16.4 : exhaust ? 12.1 : gear ? 21.3 : kind==="propeller" ? 38.8 : 6.1;
          bed((t,d,v) => {
            const h = loop ? f : f*(gear ? .75 : 1.19);
            const end = f*(loop ? 1.02 : gear ? 1.13 : .79);
            const attack = loop ? .42 : gear ? .05 : .28;
            const span = !loop && gear ? Math.min(d,2.4) : d;
            band(t,span,v,air ? f*4.9 : f*1.32,air ? .6 : 1.43,attack,beat);
            band(t,span,.54*v,gear?1573:f*3.18,.87,attack,beat*.97);
            tone(t,span,v*(air?.34:.88),h,end,attack,beat);
            tone(t,span,.52*v,h*2,end*2.01,attack,beat);
            if (rotor || exhaust) band(t,span,.83*v,76,1.31,attack,beat);
          });
          if(exhaust)grains(Math.round(span*beat),span,(t,v)=>{
            band(t,.087,.73*v,f*.87,1.52,.083);
            band(t,.045,.36*v,f*4.3,.92,.19);
          });
          break;
        }
        case "horn":
          tone(start,1.72,.87,f,f*.981,.107,1.9);
          tone(start,1.61,.64,f*1.527,f*1.487,.075);
          tone(start,1.15,.42,f*1.97,f*1.99,.094);
          break;
        case "whistle":
          band(start,2.1,.89,f*1.9,.63,.1);
          tone(start+.04,.28,.56,f*.61,f,.68);
          tone(start+.212,1.51,.85,f,f*.97,.047,8.4);
          tone(start+.22,1.18,.41,f*2.03,f*1.98,.039);
          break;
        case "insect":
          if(loop)targetRms=.11;
          bed((t,d,v)=>band(t,d,.4*v,f*.83,10,.4,32.4));
          scatter(8,span,(t,v) => {
            const h=f*between(.86,1.11), d=between(.28,.92);
            tone(t,d,.32*v,h,h*1.016,.26,between(21,51));
            band(t,d,.43*v,h,18,.31,between(33,79));
            band(t,d*.91,.38*v,h*1.41,23,.21,26);
          });
          break;
        case "hoof":
          // A pair of feet scuffs the bank, with a damp second contact.
          grains(5,span*.82,(t,v) => {
            for (const delay of [0,between(.14,.28)]) {
              tone(t+delay,.16,.68*v,f,f*.43);
              band(t+delay,.31,v,f*3.1,.7,.038);
              band(t+delay+.027,.28,.61*v,2093,1.3,.19);
            }
          });
          break;
        case "bellow":
        case "grunt": {
          const low=kind==="grunt", d=low?.63:1.55, flutter=low?31:14;
          band(start,d,.83,f,2.4,.15,flutter);
          band(start+.08,d,.6,low?638:1063,3.8,.26,flutter*.96);
          tone(start+.05,d*.94,.73,f,f*(low?.52:.83),.2,flutter);
          tone(start+.03,d*.83,.39,f*1.94,f*(low?1.09:1.57),.22,flutter*.82);
          band(start+d*.7,.43,.71,310,.7,.18,12.4);
          break;
        }
        case "dolphin":
          // Short echolocation clicks tighten up at closest approach.
          for(let j=0;j<19;j++)band(start+.044*j-.00081*j*j,.014,.85,f*1.66,1.8,.071);
          tone(start+.043,.273,.48,.64*f,f*1.46,.53,7.8);
          tone(start+.251,.238,.41,f*1.41,.7*f,.1,9.1);
          break;
        case "swan":
          grains(2,.61,(t,v)=>{
            band(t,.75,.73*v,f*2.7,.95,.27);
            tone(t,.45,.6*v,f*1.08,f*.8,.21,14.4);
            tone(t,.42,.49*v,f*2.07,f*1.67,.17,14.5);
            band(t+.25,.81,v*.45,f*.44,2.7,.12);
          });
          break;
        case "call":
        case "gull": {
          const gull=kind==="gull";
          scatter(gull?4:6,loop?span*.84:1.16,(t,v)=>{
            const h=f*between(.87,1.12), d=gull?between(.31,.53):between(.069,.2);
            tone(t,d*.44,v*.71,h*.86,h*1.16,.27,13);
            tone(t+d*.29,d,v*.77,h*1.16,h*(gull?.7:.84),.21,17);
            tone(t+d*.28,d*.81,v*.36,h*2.35,h*1.62,.26,19.1);
            band(t,d*1.44,.41*v,h*1.76,6.1,.29);
            if(gull)band(t+.11,d,.46*v,h*.81,3.8,.22,31);
          });
          break;
        }
        case "seal":
        case "whale":
        case "monkey": {
          const deep=kind==="whale";
          const count=deep ? 1 : kind==="monkey" ? 9 : 4;
          grains(count,loop ? span*.71 : 1.22,(t,v) => {
            const h=f*between(.81,1.21), d=deep?2.54:kind==="monkey"?.156:.48;
            const target = h*(kind==="seal" ? .85 : .49);
            tone(t,d,v,h,target,.29,deep ? 2.3 : 15.6);
            tone(t,d,.48*v,h*1.991,target*2.06,.21);
            band(t,d,.31*v,h,4.2,.23);
          });
          break;
        }
        case "crowd":
          bed((t,d,v) => band(t,d,v,f,1.7,.41,2.95));
          grains(27,span,(t,v) => {
            const h=f*between(.46,.93);
            tone(t,.74,.34*v,h,h*between(.82,1.48),.43,6);
            band(t,.36,.33*v,h*3.3,.65);
          });
          break;
        case "arc":
          grains(12,.79,(t,v) => {
            band(t,.083,.9*v,f,.65,.054);
            tone(t,.112,v*.62,823,129,.043,88);
          });
          break;
        default: throw Error("Unknown sound " + token);
      }
    }
    let peak = 0, energy = 0;
    for (let i=0; i<length; ++i) {
      // The final few milliseconds of a one-shot always settle to zero.
      if (!loop && i>length-192) data[i] *= (length-1-i)/192;
      peak = Math.max(peak, Math.abs(data[i]));
      energy += data[i] * data[i];
    }
    if (!(peak > 0 && Number.isFinite(energy))) throw Error("Empty sound " + description);
    const scale = Math.min(.92/peak, targetRms/Math.sqrt(energy/length));
    for (let i=0; i<length; ++i) data[i] *= scale;
    return buffer;
  }

  function design(track) {
    const {plan, id} = track;
    const row = places[id], profile = plan.zones[0]?.audioProfile;
    const pair = regions[profile];
    if (!row || !pair || plan.zones.length!==4 || plan.zones.some(z=>z.audioProfile!==profile))
      throw Error("No soundscape for " + id + "/" + profile);
    const anchors = new Map(plan.anchors.map(a=>[a.stableId,a]));
    const station = key => {
      const a = anchors.get(key);
      if (!a) throw Error("No acoustic anchor " + key);
      return a;
    };
    const textures = row[1].split(" ");
    if (textures.length!==4 || new Set(textures.map(s=>s.split(":")[0])).size!==4)
      throw Error("Invalid station sound " + id);
    if (plan.events.length!==Object.keys(row[2]).length ||
        new Set(plan.events.map(e=>e.audioCue)).size!==plan.events.length ||
        new Set(plan.events.map(e=>e.id)).size!==plan.events.length)
      throw Error("Incomplete episode sounds " + id);
    const sites = [row[0],"H01","F02.2","C02"];
    const zones = ["approach","M","B","exit"].map((edge,i)=>{
      const j = track.reverse && (i===0 || i===3) ? 3-i : i;
      const zone = plan.zones.find(z=>z.edgeId===edge);
      if (!(zone?.transition>0)) throw Error("Missing acoustic transition " + id+"/"+edge);
      const anchor = station(id+"/"+sites[j]);
      const radius = anchor.footprint.radius;
      const height = anchor.heightRange[1] - anchor.pose.y;
      const point = {...anchor.pose,y:anchor.pose.y+Math.min(11,height*.23)};
      const samples = plan.edges.find(e=>e.id===edge).sampleTable;
      // On a stretched course the bank may lie several hundred metres
      // behind the sign. Leave enough reach for the outgoing crossfade.
      let reach = 0;
      for (const p of samples)
        reach=Math.max(reach,Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)+p.widthLeft);
      return {
        id:anchor.stableId, sound:textures[j], transition:zone.transition,
        range:Math.max((i===2?150:i===1?334:416)+radius*2.7,1.37*(reach+zone.transition)),point,
      };
    });
    const events = plan.events.map(e => {
      if (!Object.hasOwn(row[2],e.audioCue)) throw Error("No episode sound " + id+"/"+e.audioCue);
      if (e.clock!=="tick" || !(e.duration>0) || !e.replayKey) throw Error("Invalid episode clock " + id+"/"+e.id);
      const sound=row[2][e.audioCue].replace("@catapult",()=>"@"+SeaRace.vignettes.catapult(track.length));
      return {id:e.id, sound, source:e, anchor:station(e.anchorId)};
    });
    return {profile, pair, zones, events};
  }

  const progress = (t,p) => p.progress - ((p.lap || 1)-1)*t.length;
  // Equal-power transitions in local metres. The split uses the edge that
  // the hull actually entered. Its shorter route has its own metre scale.
  function balance(track, rider, zones, out) {
    const q = progress(track,rider);
    const {split,merge,ratio} = track.branch;
    const side = rider.edgeId==="B", m = side ? ratio : 1;
    const width = zones[side?2:1].transition;
    const enter = smooth((q-split)*m/width), exit = smooth(1-(merge-q)*m/width);
    const inArm = enter*(1-exit);
    const onGrid = track.sprint ? 0 : smooth(1-(track.length-q)/zones[3].transition);
    out[0] = Math.sqrt(1-enter+onGrid);
    out[1] = side ? 0 : Math.sqrt(inArm);
    out[2] = side ? Math.sqrt(inArm) : 0;
    out[3] = Math.sqrt(exit-onGrid);
  }

  function shelter(track,p) {
    const rt = track.plan.runtime, c = rt.passage, q = progress(track,p);
    if (p.edgeId==="B" && c.overhead) {
      const f = (q-track.branch.split)/track.branch.span;
      const u = track.reverse ? 1-f : f;
      const s = u*track.branch.length;
      const j = Math.round(u*(c.rows.length-1)), row = c.rows[j];
      if (!row || p.hullY > row.y+c.clearance) return 0;
      const seam = row.window ? .16 : c.rows[j-1]?.window || c.rows[j+1]?.window ? .54 : 1;
      const weight = c.continuous ? 1 : c.style==="bridge" ? .86 : .5;
      return seam * weight * smooth((s-c.first+5)/9) * smooth((c.last-s+5)/9);
    }
    const at = track.toWorld(q);
    let room = 0;
    for (const centre of rt.bridges) {
      const gap = Math.abs(at-centre);
      room = Math.max(room,.74*smooth(1-Math.min(gap,track.length-gap)/15));
    }
    return room;
  }

  // Segment/segment in XZ plus a true height test. Low guards, windows,
  // open tunnel mouths and an aircraft high above the wall remain audible.
  function blocked(passage, ear, point) {
    const dx = point.x-ear.x, dz = point.z-ear.z;
    for (const wall of passage.walls) {
      const {x1,z1,x2,z2} = wall;
      const x=x1-ear.x, z=z1-ear.z, u=x2-x1, v=z2-z1;
      const det=dx*v-dz*u;
      if (Math.abs(det)<.00001) continue;
      const impact = (x*v-z*u)/det;
      if (impact<=0 || impact>=1) continue;
      const section = (x*dz-z*dx)/det;
      if (section<0 || section>1) continue;
      const y = ear.y + (point.y-ear.y)*impact;
      if (y >= wall.lower && y <= wall.upper) return true;
    }
    return false;
  }

  function locate(passage, ear, point, range, room, out) {
    const x=point.x-ear.x, y=point.y-ear.y, z=point.z-ear.z;
    const distance = Math.hypot(x,y,z), radial = 1/Math.max(3,distance);
    const pan = clamp((x*ear.rx+z*ear.rz)*radial, -.94,.94);
    const attenuation = point.gain ?? smooth(1-distance/range);
    const closed = attenuation>0 && (blocked(passage,ear,point) ||
      (room>.69 && y>passage.clearance && distance<range));
    const receding = (x*ear.rz-z*ear.rx) * radial < 0;
    const speed = (point.velocity ?? -((point.vx||0)*x+(point.vz||0)*z)*radial)
      + (ear.vx*x+ear.vz*z)*radial;
    out.distance = distance;
    out.pan = pan;
    out.gain = attenuation * (closed?.31:1) * (receding?.91:1);
    out.cutoff = closed ? 735 : (receding ? 6900 : 12700)/(1+distance*.006);
    out.blocked = closed;
    out.pitch = 343/(343-clamp(speed,-64,64));
    return out;
  }

  // The valve is the solver's valve. Its pressure hiss reaches the rider
  // before the column of water. At the maximum, the noisy plume takes over.
  function pressure(a, time) {
    const vent = a.kind==="vent", lo=vent?.38:.4, band=vent?.52:.4;
    const pulse = at => .5 + .5*SeaRace.actionPlan.signal(a,at);
    const now = smooth((pulse(time)-lo)/band);
    const ahead = smooth((pulse(time+.68)-lo)/band);
    return {now, rise:Math.max(0,ahead-now)};
  }

  function connect(ctx, node, output) {
    const pan = ctx.createStereoPanner?.();
    if (pan) node.connect(pan).connect(output);
    else node.connect(output);
    return pan?.pan;
  }

  const caution = new Set((
    "fissure calving airboat lift containerDrop lavaBubble avalanche meteor slab eruption bomb blowholes fracture "+
    "raiseBridge gate tree flood rockfall sandstorm discharge steam log pierFall breaker waterspout"
  ).split(" "));

  class Scene {
    constructor(engine,track) {
      const {ctx} = engine;
      this.engine = engine;
      this.track = track;
      this.plan = design(track);
      this.ear = {};
      this.space = {};
      this.channels = new Map();
      this.mobile = new Map();
      this.weights = new Float32Array(4);
      this.warned = new Map();
      this.bytes = this.frame = this.envelopeBytes = this.focus = 0;
      const {zones,events,pair,profile} = this.plan;
      this.banks = ctx.createGain();
      this.effects = ctx.createGain();
      this.banks.connect(engine.world);
      this.effects.connect(engine.world);
      this.levels(true);
      // Relatively prime loop lengths decouple the gusts and point sources.
      this.region = [this.render(pair[0],profile+0,4.181,true),null];
      // Start the bed and current shore immediately. The quieter second
      // layer joins at its world-clock phase on the next frame, before the
      // remaining buffers are prepared one at a time during the countdown.
      this.queue = [...zones,...events];

      // Three finite early reflections. No feedback loop and no tail timer.
      // The dry warning bus bypasses both the room and the obstruction filter.
      this.reflections = [];
      if (ctx.createDelay) {
        this.damping = ctx.createBiquadFilter();
        this.damping.type = "lowpass";
        this.damping.frequency.value = 2300;
        engine.world.connect(this.damping);
        for (const pan of [-.67,.67,.06]) {
          const tap = ctx.createDelay(.42), gain = ctx.createGain();
          tap.delayTime.value = pair[3];
          gain.gain.value = 0;
          this.damping.connect(tap).connect(gain);
          const side = connect(ctx,gain,engine.mix);
          if (side) side.value=pan;
          this.reflections.push({delay:tap.delayTime,gain:gain.gain,output:gain});
        }
      }
    }

    levels(initial=false) {
      const {ctx,settings}=this.engine;
      const set=(param,level)=>{
        if (initial) param.value=level;
        else param.setTargetAtTime(level,ctx.currentTime,.022);
      };
      set(this.banks.gain,clamp(settings.waterVolume ?? 1));
      set(this.effects.gain,clamp(settings.fxVolume ?? 1));
    }

    render(sound, key, seconds, loop) {
      const {id,plan} = this.track;
      const seed = SeaRace.plans.seedFor(id,plan.identity.seed,"sound",key);
      const buffer = synth(this.engine.ctx,sound,seed,seconds,loop);
      this.bytes += buffer.length*4;
      return buffer;
    }

    prepare(cue) {
      if (!cue.buffer) {
        const event=cue.source;
        cue.buffer=this.render(cue.sound,event?.replayKey ?? cue.id,event ? event.duration/120 : 3.713,!event);
        if (event) {
          // A 40 ms loudness contour lets the motor yield for real sounds,
          // not for a silent prelude, an occluded strike or the entire clip.
          const pcm=cue.buffer.getChannelData(0), stride=rate/25;
          cue.power=new Float32Array(Math.ceil(pcm.length/stride));
          this.envelopeBytes+=cue.power.byteLength;
          for(let i=0;i<cue.power.length;++i){
            const end=Math.min((i+1)*stride,pcm.length);
            let sum=0;
            for(let j=i*stride;j<end;++j)sum+=pcm[j]*pcm[j];
            cue.power[i]=Math.sqrt(sum/stride);
          }
        }
      }
      return cue.buffer;
    }

    // One slot per role. Continuous sources start at their world-clock phase.
    // Re-entering a playing episode starts at the equivalent buffer offset,
    // never at a second attack. All times are seconds except event ticks.
    at(slot, group, buffer, weight, pan, cutoff, pitch=1, phase=null, key=buffer, resonance=0) {
      if (!(weight>.00004)) return;
      const engine=this.engine, ctx=engine.ctx, now=ctx.currentTime, loop=phase==null;
      cutoff=Math.min(ctx.sampleRate*.47,cutoff);
      let voice=this.channels.get(slot);
      if (!loop && voice?.key===key) {
        // Audio and fixed-step simulation can advance at different rates on
        // a slow frame. Absorb ordinary drift without repeating an attack.
        // Recover larger stalls by seeking into the recorded action.
        const elapsed=now-voice.last;
        // Integrate the same exponential ramp used by playbackRate below.
        // A 1× to ¼× cut would shift impacts by ~39 ms, so cuts are instant.
        voice.position+=elapsed*voice.rate+.052*(voice.from-voice.rate)*(1-Math.exp(-elapsed/.052));
        const drift=phase-voice.position;
        if (Math.abs(drift)>.16) {
          this.drop(slot,voice);
          voice=null;
        } else pitch*=clamp(1+drift/.55,.86,1.14);
      }
      if (voice?.key !== key) {
        if (voice) this.drop(slot,voice);
        const source=ctx.createBufferSource(), gain=ctx.createGain(), tone=ctx.createBiquadFilter();
        if (!engine.claim(source,group)) return;
        source.buffer=buffer;
        source.loop=loop;
        gain.gain.value=0;
        tone.type=resonance?"bandpass":"lowpass";
        tone.frequency.value=cutoff;
        tone.Q.value=resonance;
        const bed=group==="region" || group==="shore" || group==="action";
        const side=connect(ctx,gain,bed ? this.banks : this.effects);
        if (side) side.value=pan;
        source.connect(tone).connect(gain);
        source.playbackRate.value=pitch*this.rate;
        const position=loop ? Math.max(this.time,0)%buffer.duration : Math.min(phase,buffer.duration-.0001);
        source.start(now,position);
        voice={key,source,side,gain:gain.gain,filter:tone.frequency,q:tone.Q,position};
        this.channels.set(slot,voice);
      }
      voice.seen=this.frame;
      voice.fade=null;
      voice.side?.setTargetAtTime(pan,now,.057);
      voice.filter.setTargetAtTime(cutoff,now,.056);
      if (resonance) voice.q.setTargetAtTime(resonance,now,.06);
      voice.last=now;
      voice.rate=pitch*this.rate;
      const speed=voice.source.playbackRate;
      if (!loop && this.rate!==voice.scale) {
        speed.setValueAtTime(voice.rate,now);
        voice.scale=this.rate;
        voice.from=voice.rate;
      } else {
        if (!loop) voice.from=speed.value;
        speed.setTargetAtTime(voice.rate,now,.052);
      }
      voice.gain.setTargetAtTime(weight,now,loop?.051:.012);
    }

    drop(slot,voice) {
      this.engine.stop(voice.source);
      this.channels.delete(slot);
    }

    roomMix(rider) {
      const pair = this.plan.pair, now = this.engine.ctx.currentTime;
      const inside = this.room = shelter(this.track,rider);
      const first = 2*clamp(this.track.branch.clearance-1.6,4.2,12)/343;
      const delay = pair[3] + (first-pair[3])*inside;
      const level = pair[2]*(1-inside) + inside*.28;
      for (let i=0; i<this.reflections.length; ++i) {
        const tap=this.reflections[i];
        tap.gain.setTargetAtTime(level*(i===0?1:i===1?.7:.46),now,.071);
        tap.delay.setTargetAtTime(delay*(i===0?1:i===1?1.38:2.08),now,.105);
      }
    }

    point(emitter, range) {
      return locate(this.track.plan.runtime.passage,this.ear,emitter,range,this.room,this.space);
    }

    moving(slot, actor, emitter) {
      const sound=movers[actor.kind];
      if (!sound) throw Error("No moving source "+actor.kind);
      const range=emitter ? actor.range : 129;
      const point=emitter ? actor : {x:actor.x,y:actor.hullY+.8,z:actor.z,vx:actor.vx,vz:actor.vz};
      const space=this.point(point,range);
      if (space.gain<.006) return;
      const id=emitter ? actor.stableId : actor.id;
      this.focus=Math.max(this.focus,.33*space.gain);
      if (!this.mobile.has(id)) this.mobile.set(id,this.render(sound,id,2.117,true));
      const buffer=this.mobile.get(id), previous=this.channels.get(slot);
      if (previous && previous.key!==buffer) {
        // Crossing traffic trades places at equal distance. Fade the old
        // actor out under the new one, with room for just one trailing voice.
        const tail=slot+"/tail", oldest=this.channels.get(tail);
        if (oldest) this.drop(tail,oldest);
        this.channels.delete(slot);
        this.channels.set(tail,previous);
      }
      this.at(slot,slot,buffer,.21*space.gain,space.pan,space.cutoff,space.pitch);
    }

    contact(route) {
      let nearest=null, d=129*129;
      for (const p of route?.motion ?? []) {
        if (p.hidden) continue;
        const d2=(p.x-this.ear.x)**2+(p.z-this.ear.z)**2;
        if (d2<d) {d=d2; nearest=p;}
      }
      if (nearest) this.moving("traffic",nearest,false);
    }

    water(rider) {
      let best=null, strongest=0;
      for (const a of this.track.plan.runtime.actions) {
        const x=a.x-this.ear.x, z=a.z-this.ear.z;
        const r=a.range+76;
        if (x*x+z*z>=r*r) continue;
        // A nearby jet in the other channel must not mask this one.
        const side=(a.edgeId==="B") !== (rider.edgeId==="B");
        const weight=smooth(1-Math.hypot(x,z)/r)*(side?.23:1);
        if (weight>strongest) {strongest=weight; best=a;}
      }
      if (!best) return;
      const [hz,q,level] = materials[best.kind];
      const at=this.point(best,best.range+76);
      let frequency=hz, gain=level*strongest;
      if (best.kind==="jet" || best.kind==="vent") {
        const {now,rise}=pressure(best,this.time);
        frequency=hz*(.62 + .25*now + 1.16*rise);
        gain*=.1 + .85*now + .83*rise;
      } else {
        const signal=SeaRace.actionPlan.signal(best,this.time);
        frequency*=1+.15*signal;
        gain*=.82+.18*signal;
      }
      gain*=clamp(rider.water?.config?.wave_audio_intensity ?? 1,0,2);
      this.at("action","action",this.engine.noise,gain*(at.blocked?.24:1),at.pan,
        Math.min(at.cutoff,frequency),1,null,this.engine.noise,q);
    }

    signal(f,to,pan) {
      if (this.engine.settings.fxVolume===0) return;
      this.engine.duck();
      this.engine.note(f,to,.18,.153,"triangle",0,this.engine.signal,pan);
      this.engine.note(f*1.93,to*1.81,.087,.047,"sine",.027,this.engine.signal,pan);
    }

    warn(event) {
      if (!caution.has(event.cue) || this.warned.get(event.id)===event.lap) return;
      const cue=this.plan.events.find(e=>e.id===event.id);
      if (!cue) return;
      this.warned.set(event.id,event.lap);
      this.signal(881,1164,.58*this.point(cue.anchor.pose,490).pan);
    }

    admission(open) {
      const branch=this.track.plan.alternatives[0];
      // Match the HUD. The physical shutters can be heard immediately,
      // but the navigator only identifies an already discovered shortcut.
      if (branch.secret && !this.discovered) return;
      if (!(this.station>=branch.approach-6 && this.station<branch.split)) return;
      if (this.advised===open) return;
      this.advised=open;
      this.signal(739,open?1035:388,branch.side*.58);
    }

    episodes(route) {
      for (const event of route?.active ?? []) {
        // Replay reconstructs route state without emitting live HUD events.
        // Crossing the logged transition plays a warning once. Seeking into
        // an existing warning or changing camera must remain silent.
        if (event.state==="warning" && this.tick<event.at && event.at<=route.tick)
          this.warn({id:event.id,lap:event.lap,cue:event.source.audioCue});
        if (event.state!=="active") continue;
        const cue=this.plan.events.find(e=>e.id===event.id);
        const {anchor,source} = cue;
        const point=SeaRace.vignettes.point?.(this.track,source,anchor,event.ratio,event.weight) ?? anchor.pose;
        const space=this.point(point,430+anchor.footprint.radius*2.5);
        const phase=event.ratio*source.duration/120;
        this.at(event.id,"episode",this.prepare(cue),.53*space.gain,space.pan,space.cutoff,1,phase,event.at);
        const index=Math.floor(phase*25);
        let energy=0;
        for(let i=index;i<Math.min(index+4,cue.power.length);++i)energy=Math.max(energy,cue.power[i]);
        this.focus=Math.max(this.focus,smooth((energy*space.gain-.009)/.13));
      }
    }

    update(rider,route,time,rateScale,weather,camera,discovered=false) {
      const t=this.track, ear=this.ear, now=this.engine.ctx.currentTime;
      if (time<this.time || time-this.time>.35) {
        for (const [k,v] of this.channels) this.drop(k,v);
        this.station=null;
        this.tick=undefined;
        this.advised=null;
        this.warned.clear();
      }
      this.rate=rateScale;
      this.time=time;
      this.discovered=discovered;
      this.focus=0;
      ++this.frame;
      // A detached rider hears the scene at the landing point. Orbiting a
      // replay changes the stereo axis, never the episode or checkpoint clock.
      const fallen=rider.fallen && Number.isFinite(rider.fallX+rider.fallY+rider.fallZ);
      ear.x=fallen ? rider.fallX : rider.x;
      ear.z=fallen ? rider.fallZ : rider.z;
      ear.y=fallen ? rider.fallY+.43 : (rider.hullY ?? 0)+1.4;
      const yaw=camera?.aim && camera?.eye ?
        Math.atan2(camera.aim[0]-camera.eye[0],camera.aim[2]-camera.eye[2]) :
        fallen && Number.isFinite(rider.fallYaw) ? rider.fallYaw : rider.yaw;
      ear.rx=-Math.cos(yaw);
      ear.rz=Math.sin(yaw);
      ear.vx=(fallen?rider.fallVX:rider.vx)||0;
      ear.vz=(fallen?rider.fallVZ:rider.vz)||0;

      this.roomMix(rider);
      const rain=weather?.rain || 0, wind=clamp((weather?.wind ?? 0)/16);
      const sky=11500-this.room*9300;
      this.at("air","region",this.region[0],.16+.021*wind,-.33,sky);
      if (this.frame>1) {
        this.region[1]??=this.render(this.plan.pair[1],this.plan.profile+1,6.317,true);
        this.at("detail","region",this.region[1],.157-.021*rain,.36,sky);
      }
      const zones=this.plan.zones;
      balance(t,rider,zones,this.weights);
      for (let i=0;i<zones.length;i++) {
        const z=zones[i], weight=this.weights[i];
        if (!weight) continue;
        const s=this.point(z.point,z.range);
        this.at(z.id,"shore",this.prepare(z),.3*weight*s.gain,s.pan,s.cutoff,s.pitch);
      }
      const mover=SeaRace.exhibits.emitter(t,time,ear);
      if (mover) this.moving("collection",mover,true);
      const previous=this.station;
      this.station=progress(t,rider);
      if (route?.enabled!==false) {
        this.contact(route);
        this.water(rider);
        this.episodes(route);
        const {approach}=t.plan.alternatives[0];
        if (this.station<approach-6) this.advised=null;
        if (previous!=null && this.station>=approach && (previous<approach || this.advised!=null))
          this.admission(route?.entryOpen ?? true);
      }
      this.tick=route?.tick;
      const separation=fallen ? Math.hypot(ear.x-rider.x,ear.z-rider.z) : 0;
      const focus=this.focus*clamp(this.engine.settings.fxVolume ?? 1);
      const motor=this.engine.ride.gain, level=(.76-.37*focus)*(1-.66*smooth((separation-2)/19));
      motor.setTargetAtTime(level,now,level<motor.value?.054:.239);
      for (const [slot,v] of this.channels) {
        if (v.seen===this.frame) continue;
        if (v.fade==null) {
          v.fade=now;
          v.gain.setTargetAtTime(0,now,.028);
        } else if (now-v.fade>.17) this.drop(slot,v);
      }
      if (this.frame>2 && this.queue.length) this.prepare(this.queue.shift());
    }

    dispose() {
      for (const [slot,v] of this.channels) this.drop(slot,v);
      this.banks.disconnect();
      this.effects.disconnect();
      this.banks=this.effects=null;
      for (const tap of this.reflections) tap.output.disconnect();
      this.damping?.disconnect();
      this.reflections.length=0;
      this.damping=null;
      this.mobile.clear();
      this.warned.clear();
      this.engine=this.track=this.plan=this.region=this.queue=null;
      this.bytes=this.envelopeBytes=0;
    }
  }

  return Object.freeze({ Scene, design, balance, shelter, blocked, locate, pressure, sharedBytes:sine.byteLength });
})();
