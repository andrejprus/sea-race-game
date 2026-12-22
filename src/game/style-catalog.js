"use strict";

SeaRace.styleCatalog = (() => {
  const { appearance, layer } = SeaRace.customize;
  // Indices are permanent purchase IDs. The first ten retain the original
  // paint, finishes and markings, including the two special colourways.
  // prettier-ignore
  const classics=[
    ["Мандарин",240,"#ff510b","slashes",0],
    ["Лёд",310,"#f3f8ff","star",2],
    ["Кобальт",390,"#105dff","arrows",1],
    ["Лайм",480,"#a0f515","wave",3],
    ["Коралл",620,"#fa2053","flame",2,4],
    ["Лазурь",740,"#02e9ce","fins",4,8],
    ["Ультрафиолет",880,"#9541fe","wings",3,12],
    ["Чемпион",1070,"#ffbd1f","checker",5,16],
    ["Магма",1260,"#9e1028","bolt",2],
    ["Полярная ночь",1440,"#161d49","sun",3],
  ];
  // Each palette pairs the hull, trim and waterline with a second ink,
  // finish, emblem and a layout built out of editable decal layers.
  // prettier-ignore
  const collection=[
    ["Роза ветров",1610,"#144874","#ffe1a3","#0c1d32","#f26b40",2,"compass","sail","navigator"],
    ["Прибой",1780,"#17b6c0","#eefaff","#043e63","#08365e",0,"wave","sail","ribbon"],
    ["Красный пульс",1960,"#ec233a","#fff9e9","#291322","#13172c",1,"pulse","bolt","circuit"],
    ["Графит",2150,"#353c4a","#f2da51","#090d14","#a7afbc",4,"slashes","checker","band"],
    ["Маракуйя",2380,"#ffbf0f","#5b135c","#3a163c","#f8347e",3,"palm","sun","island"],
    ["Северный лёд",2600,"#b5f3fc","#125fbb","#17255c","#f9fafa",2,"peaks","compass","ridge"],
    ["Скат",2850,"#201959","#20e8f0","#0f1333","#f43987",3,"ray","fins","shadow"],
    ["Косатка",3100,"#141923","#edf7f8","#24516a","#00cbe9",0,"orca","wave","ribbon"],
    ["Сакура",3360,"#f9a4c4","#580f2c","#381631","#fff6d8",3,"sun","wings","island"],
    ["Бронза",3650,"#9d5736","#ffcf87","#201819","#101019",2,"trident","compass","navigator"],
    ["Спектр",3940,"#6757ee","#b6fa2d","#171c4f","#05ffd5",3,"comet","arrows","circuit"],
    ["Бирюзовый риф",4300,"#007466","#ffe59e","#043a49","#71fff2",2,"fins","ray","reef"],
    ["Кракен",4680,"#3d1738","#fa6544","#120e2d","#ffe1ad",1,"octopus","rings","shadow"],
    ["Мираж",5080,"#eead6e","#1a304a","#3e1a21","#c9371d",0,"peaks","sun","ridge"],
    ["Шторм",5500,"#2b4668","#eaf6ff","#0b182c","#83ebff",4,"bolt","pulse","band"],
    ["Лунный парус",5990,"#11163e","#ecd7ff","#101027","#b198ff",3,"sail","star","island"],
    ["Пламя",6520,"#661428","#ffec6e","#210c22","#ff4420",2,"flame","comet","reef"],
    ["Киберволна",7100,"#0c2946","#ff4be0","#14122e","#00ffdc",4,"pulse","wave","circuit"],
    ["Сверхновая",7760,"#8e275f","#ffe4cd","#291548","#ff8a2f",3,"comet","star","shadow"],
    ["Посейдон",8460,"#145585","#ffcf61","#10132b","#e9fcff",5,"trident","ray","crown"],
  ];
  const paints = [
    ...classics.map(([name, price, hex, mark, finish, stages = 0]) => ({
      name,
      price,
      hex,
      mark,
      finish,
      stages,
    })),
    ...collection.map(([name, price, hex, trim, base, accent, finish, mark, badge, layout]) => ({
      name,
      price,
      hex,
      trim,
      base,
      accent,
      finish,
      mark,
      badge,
      layout,
      stages: 0,
    })),
  ];

  function original(i, p, look) {
    const c = look.colors;
    c.body = c.helmet = p.hex;
    c.trim = i % 3 !== 1 ? "#fff1c8" : "#151e35";
    c.base = i % 2 ? "#162243" : "#16181d";
    c.suit = i < 4 ? c.body : c.trim;
    c.grip = i % 2 ? c.body : "#212626";
    if (i === 8)
      Object.assign(c, {
        trim: "#ff8d24",
        base: "#180e18",
        seat: "#270e17",
        metal: "#d3a075",
        suit: "#bf202a",
        grip: "#ed6339",
        glass: "#ff9116",
      });
    if (i === 9)
      Object.assign(c, {
        trim: "#50ffdf",
        base: "#0c0c31",
        seat: "#2e1759",
        metal: "#bacaff",
        suit: "#00bfac",
        grip: "#25eecf",
        glass: "#8451ff",
      });
    look.decals = [
      layer({ type: p.mark, color: c.trim, x: -14, y: 4, size: 152 }),
      layer({
        type: "number",
        text: String(10 + 7 * i),
        area: "top",
        color: c.trim,
        size: 141,
        x: 10,
        angle: 0,
      }),
    ];
  }
  function decorate(look, p, i) {
    const { mark, badge, trim, accent, base, hex } = p;
    const c = look.colors;
    Object.assign(c, {
      body: hex,
      helmet: hex,
      trim,
      base,
      seat: base,
      metal: p.finish === 5 ? trim : "#afbaca",
      suit: trim,
      grip: accent,
      glass: accent,
    });
    const add = (type, color, x, y, size, angle = 0, opacity = 100, area = "both") =>
      look.decals.push(layer({ type, color, x, y, size, angle, opacity, area }));
    const side = (type, color, x, size) => add(type, color, x, 0, size);
    switch (p.layout) {
      case "navigator":
        add("slashes", accent, -55, 0, 234, -12, 74);
        add("rings", trim, 12, 0, 172, 0, 39);
        add(mark, trim, 12, 1, 152, 0);
        side("arrows", trim, 76, 68);
        break;
      case "island":
        add("sun", accent, 20, 3, 226);
        add(mark === "sun" ? "palm" : mark, trim, 8, 1, 178);
        add("wave", base, 35, -52, 205);
        add("wave", trim, -43, -34, 173);
        break;
      case "ridge":
        add("sun", accent, 23, 20, 189);
        add(mark, trim, -4, 4, 236);
        add(mark, base, -35, -42, 175, 0, 84);
        break;
      case "band":
        add("slashes", base, -28, 0, 250, 0, 78);
        add("checker", accent, 44, -24, 145, -8);
        add(mark, trim, -30, 3, 174);
        add("arrows", trim, 58, 39, 89, -8);
        break;
      case "ribbon":
        add("wave", accent, 8, 0, 248, 9);
        add(mark, trim, 4, 16, 207, -5);
        add("wave", trim, -42, -37, 153, 9);
        break;
      case "circuit":
        add("arrows", accent, -36, 0, 220, -6, 77);
        add("arrows", base, 5, -12, 157, -6);
        add(mark, trim, 2, 6, 203, -5);
        add("slashes", accent, 72, 5, 92);
        break;
      case "shadow":
        add("rings", accent, -6, 0, 226, 0, 46);
        add(mark, accent, -8, -14, 173, -8, 82);
        add(mark, trim, -1, 0, 173, -8);
        side("slashes", accent, 71, 91);
        break;
      case "reef":
        add(mark, accent, 23, 14, 231, -10);
        add(mark, trim, -25, -23, 174, -10);
        side(badge, trim, 58, 90);
        break;
      case "crown":
        add("wings", accent, 0, -13, 247);
        add("rings", base, 0, 0, 197);
        add(mark, trim, 0, 8, 174);
        side("slashes", trim, -78, 91);
        side("slashes", trim, 78, 91);
        break;
    }
    add("slashes", base, 0, 0, 225, 0, 66, "top");
    add(badge, trim, 0, 1, 121, 0, 100, "top");
    add(mark, trim, 0, 0, 93, 0, 100, "back");
  }
  function preview(id, vehicle, jersey) {
    if (!Number.isInteger(id) || !paints[id]) return null;
    const p = paints[id],
      look = appearance(vehicle, { jersey });
    look.finish = p.finish;
    if (p.layout) decorate(look, p);
    else original(id, p, look);
    return look;
  }
  function identify(vehicle, look) {
    const id = paints.findIndex((p) => p.hex === look.colors.body);
    if (id < 0) return null;
    const preset = preview(id, vehicle, look.jersey);
    return JSON.stringify(preset) === JSON.stringify(look) ? id : null;
  }

  return { paints, preview, identify };
})();
