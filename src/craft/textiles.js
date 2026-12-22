(() => {
  "use strict";
  const game = globalThis.SeaRace;
  const { suitFabrics } = game.craftTools;

  // One reusable texture for all four articulated limbs and the saddle panels.
  // Empty ink is the chosen team colour. The cloth coordinates move with the
  // bends so even the little rows of stitching stay attached to the garment.
  const paint = (c) =>
    c[0] < 0
      ? null
      : "rgb(" +
        c
          .slice(0, 3)
          .map((n) => Math.round(n * 255))
          .join(",") +
        ")";
  const colors = suitFabrics.map((look) => look.map(paint));
  const charcoal = "#0b1321",
    thread = "#d4e4eea6",
    shade = "#030811a1";
  const size = 1536;
  let ctx,
    latest = -1,
    bitmap;
  function draw(path, color, width = 0) {
    ctx.globalCompositeOperation = color ? "source-over" : "destination-out";
    ctx.strokeStyle = ctx.fillStyle = color || "#fff";
    const shape = new Path2D(path);
    if (width) {
      ctx.lineWidth = width;
      ctx.stroke(shape);
    } else ctx.fill(shape);
    ctx.globalCompositeOperation = "source-over";
  }
  function sew(path, accent = thread) {
    draw(path, shade, 7);
    ctx.setLineDash([6, 5]);
    draw(path, accent, 2.4);
    ctx.setLineDash([]);
  }
  function bind(path, main, accent) {
    draw(path, shade, 21);
    draw(path, main, 14);
    draw(path, accent, 5);
  }
  function shell(path, fill) {
    draw(path, fill);
    draw(path, shade, 7);
    draw(path, "#ffffff4c", 2.5);
  }
  function seal(x, y, w, h, stroke) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 100, h / 100);
    draw("M-49 14L-26 -21H51L31 7H-24L-7 -8H11L6 -3H25L32 -13H-21L-34 7Z", stroke);
    draw("M-47 21H22L15 29H-52Z", stroke);
    ctx.restore();
  }
  function sleeve(suit, colors) {
    const [main, lining, shield, tape] = colors;
    const shift = [0, 12, -15, 21, 6, -5, 13][suit];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 640, size);
    ctx.clip();
    draw("M0 0H640V1536H0Z", lining);
    shell("M34 0H589L537 654Q530 757 559 861L617 1492H59L128 895Q156 775 112 613Z", lining);
    sew("M44 0L140 630C191 854 135 1001 74 1502");
    sew("M577 0L516 660C506 883 562 1218 596 1506");
    // Raglan shoulder with a woven badge, reflective piping and two tabs.
    ctx.save();
    ctx.translate(shift, 0);
    shell("M87 0H569L507 223C467 298 373 344 275 388Q222 400 179 315L132 211Z", main);
    draw(
      "M134 174L191 304Q224 376 260 366C385 311 454 265 513 169L514 201Q461 317 259 393Q185 399 134 174Z",
      shield,
    );
    bind("M152 221Q205 374 265 352C364 313 459 249 490 196", charcoal, tape);
    sew("M149 260Q212 415 271 382Q431 309 475 244");
    shell("M231 139Q306 108 398 133L393 214Q365 270 307 282Q244 255 227 215Z", charcoal);
    sew("M241 146Q306 117 389 140L384 211Q354 258 307 271Q254 249 236 210Z");
    seal(312, 184, 108, 116, tape);
    draw("M281 233H339", main, 7);
    ctx.restore();
    const count = [1, 2, 2, 3, 1, 2, 3][suit];
    for (let j = 0; j < count; j++) {
      const y = 465 + j * 29;
      const path = `M-6 ${y} Q250 ${y + 49} 660 ${y - 34}`;
      draw(path, j === 0 ? tape : main, suit === 4 ? 38 : j === 0 ? 18 : 11);
    }
    sew("M-4 560Q243 611 660 526");
    // Ribbed inner elbow, padded outer elbow, tapered gauntlet.
    for (let j = 0; j < 7; j++) {
      const y = 652 + j * 36;
      const path = `M26 ${y}Q119 ${y + 29} 246 ${y - 6}`;
      draw(path, charcoal, 18);
      draw(path, "#ffffff27", 8);
    }
    shell("M340 702Q381 606 496 613Q593 649 605 761L566 938Q489 976 370 902Z", shield);
    sew("M357 705Q404 617 492 630Q571 659 588 759L549 922Q469 957 387 892Z");
    for (let j = 0; j < 5; j++) {
      const y = 697 + j * 37;
      draw(`M402 ${y}Q478 ${y - 31} 548 ${y - 4}`, charcoal, 16);
      draw(`M402 ${y - 4}Q478 ${y - 35} 548 ${y - 8}`, "#ffffff42", 4);
    }
    shell("M210 941L360 978L502 1368L257 1398Z", shield);
    draw("M220 969L334 996L450 1316L347 1273L297 1315Z", main);
    draw("M250 989L307 1004L384 1216Z", tape);
    sew("M204 901L237 1338");
    for (let i = 0; i < 3; i++) draw(`M${315 + 21 * i} 1346l12 -24`, tape, 10);
    draw("M0 1369H640V1540H0Z", charcoal);
    bind("M0 1396H640", main, tape);
    ctx.restore();
  }
  function trousers(suit, colors) {
    const [main, lining, shield, tape] = colors;
    ctx.save();
    ctx.beginPath();
    ctx.rect(640, 0, 896, size);
    ctx.clip();
    const seat = suit === 9 ? main : lining;
    draw("M640 0H1536V1536H640Z", seat);
    // Reinforced saddle and stretch gussets. The join follows the gluteal
    // contour from the outer leg to the waistband.
    const crease = "M1167 652Q1249 274 1447 143Q1494 99 1556 100";
    draw("M1167 652Q1249 274 1447 143Q1494 99 1556 100V660Z", "#00061932");
    sew(crease, "#c0d0e665");
    sew("M1183 650Q1260 284 1451 156Q1511 109 1556 113", "#02051393");
    if (suit === 9) {
      draw("M640 495L1556 495V610H640Z", lining);
      draw("M640 534H1556", shield, 13);
      sew("M640 504H1556", tape);
      draw("M1031 101Q1062 248 1151 353L1106 261L1098 86Z", shield);
    } else {
      const start = suit === 8 ? 509 : 918;
      shell(`M925 38C976 321 1110 359 1091 ${start}L1249 ${start}Q1174 370 1100 34Z`, main);
      draw(
        `M945 67C1001 347 1117 332 1111 ${start}L1145 ${start}Q1088 322 1030 50Z`,
        suit === 8 ? tape : shield,
      );
      bind(`M1055 81Q1162 474 1217 ${start}`, charcoal, suit === 8 ? shield : tape);
      sew(`M901 52C957 325 1091 385 1070 ${start}`);
      if (suit === 8) {
        draw("M640 488H1536V580H640Z", main);
        draw("M640 540H1536", tape, 13);
        sew("M640 507H1536", shade);
      } else {
        shell("M753 817Q875 742 1010 834L1114 978L991 1123Q877 1163 752 1111L687 960Z", shield);
        sew("M769 827Q874 765 1004 848L1091 978L980 1105Q877 1144 763 1097L709 960Z");
        for (let j = 0; j < 6; j++) {
          const y = 862 + j * 40;
          draw(`M770 ${y}Q865 ${y - 29} 992 ${y}`, charcoal, 21);
          draw(`M770 ${y - 4}Q865 ${y - 33} 992 ${y - 4}`, "#b7d4ee55", 4);
        }
        draw("M1208 952L1263 1433L1059 1476L1040 1168Z", main);
        sew("M1229 953L1284 1430");
        bind("M640 1392Q1077 1331 1543 1392", main, tape);
        seal(1147, 1227, 119, 130, tape);
      }
    }
    // A narrow welt and reinforcement at the elastic waistband.
    draw("M702 0H1390V61Q1110 108 702 62Z", suit === 9 ? lining : charcoal);
    draw("M739 57Q1110 96 1381 58", suit === 9 ? shield : main, 9);
    sew("M772 76Q1100 124 1362 74");
    ctx.restore();
  }
  // Print the team insignia on the actual articulated fabric. Thin
  // contrasting lines are bound to the UVs and survive elbow compression.
  function pattern(id, cut, inks) {
    const [main, , edge, tape] = inks;
    const motifs = [
      "M-32 -6Q-10 -23 2 -10T32 -8M-31 6Q-12 -8 2 4T32 6",
      "M-28 15L-15 -12L-7 3L6 -23L28 15Z",
      "M-23 0L0 -22L23 0L0 22Z M-11 0H11",
      "M-26 20L-8 -20H4L-13 20ZM-4 20L13 -20H26L9 20Z",
      "M0 -21V21M-21 0H21",
      "M-28 0Q-15 -21 0 0T28 0M0 -20V19",
      "M-24 -13L0 12L24 -13 M-10 -17L0 -7L10 -17",
    ];
    const motif = motifs[(id - 10) % motifs.length];
    const band = (x, y, n, angle) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = 0.42;
      for (let i = 0; i < n; i++) {
        draw(motif, i % 2 ? tape : edge, 4 + (id % 3));
        ctx.translate(0, 56);
      }
      ctx.restore();
    };
    band(907 + (id % 2) * 87, 129, cut === 9 ? 3 : 6, 0.22);
    if (cut < 7) band(292, 402, 5, -0.35);
    if (cut < 8) band(1214, 1128, 4, 0.28);
    if (cut !== 9) seal(1155, 328, 94, 105, main);
  }
  function fabric(suit) {
    if (bitmap && latest === suit) return bitmap;
    if (!ctx) {
      const surface = document.createElement("canvas");
      surface.width = surface.height = size;
      ctx = surface.getContext("2d", { willReadFrequently: true });
    }
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.clearRect(0, 0, size, size);
    const cut = game.wardrobe.cut(suit);
    const inks = game.wardrobe.series(suit)?.palette ?? colors[cut];
    if (cut < 7) sleeve(cut, inks);
    trousers(cut, inks);
    if (suit >= 10) pattern(suit, cut, inks);
    bitmap = ctx.getImageData(0, 0, size, size);
    latest = suit;
    return bitmap;
  }
  game.textiles = { fabric };
})();
