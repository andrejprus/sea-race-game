(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, TAU, tint, forms: { orb, ring, radial } } = k;
  const { both, trim, slate, ashlar, stucco, rubble, tile, face, ledge, hip, dial,
    windowBay, arch, spire } = k.shore;
  const gold = 0xffc241, ink = 0x213447, copper = 0x34716c, clay = 0xb34028, glass = 0x245478;
  const line = (m, a, b, r, c, mat = M.metal) => m.rod(a, b, r, r, c, mat, 5);
  const ball = (m, x, y, z, r, c = gold) => orb(m, x, y, z, r, r, c, M.metal);
  function pennant(m, h, c) {
    line(m, [0, 0, 0], [0, h, 0], .074, gold);
    m.tri([0,h,0], [0,h-1.6,0], [3.1,h-.76,.44], c, M.flag);
    ball(m, 0, h, 0, .17);
  }

  // Recessed windows, cornices and returns on the sides also read when
  // approaching a building from the opposite direction in a reverse race.
  function block(m, w, d, floors, wall, roof, options = {}) {
    const { pitch = 3.7, h = 4, trimColor = trim, bays = Math.max(2, Math.round(w / 3.33)),
      mat = stucco, pilasters = false, arcade = false, cut = d * .41 } = options;
    const top = floors * h + .72;
    m.box(0, top * .5, 0, w, top, d, wall, mat);
    m.box(0, .36, 0, w + .42, .72, d + .42, tint(wall, .68), ashlar);
    for (let j = 1; j <= floors; j++) {
      const y = j * h + .49;
      m.box(0, y, 0, w + .27, .23, d + .27, trimColor);
    }
    for (let i = 0; i < 4; i++) {
      const f = m.at(0, 0, 0, i * TAU / 4);
      const width = i % 2 ? d : w, z = (i % 2 ? w : d) * .5 + .025;
      const n = i % 2 ? Math.max(2, Math.round(d / 3.65)) : bays;
      const step = width / n;
      for (let j = 0; j < n; j++) {
        const x = step * (j + .5 - n / 2);
        for (let a = 0; a < floors; a++) {
          const y = .69 + h * a, pane = (j + a + i) % 4 === 1 ? 0x406078 : ink;
          if (!a && arcade) arch(f, x, y, z, step * .58, h * .84, trimColor, pane, .25, .16, 8);
          else windowBay(f, x, y + h * .48, z, Math.min(1.7, step * .43), h * .58, trimColor, pane, i !== 2);
        }
        if (pilasters) ledge(f, x - step * .5 + .18, top * .5, z, .39, top - .38, .23, trimColor);
      }
    }
    m.box(0, top, 0, w + .91, .39, d + .91, trimColor);
    if (pitch) hip(m, 0, top + .17, 0, w + 1.22, d + 1.22, pitch, cut, roof);
    else m.box(0, top + .23, 0, w + .62, .28, d + .62, roof);
    return top;
  }

  function portico(m, w, h, n, color = trim) {
    const eave = h + .74, x = w * .5;
    for (let j = 0; j < 5; j++) m.box(0, .084 + .166 * j, 1, w + 2.4 - .42 * j, .18, 5 - .43 * j, color, ashlar);
    for (let j = 0; j < n; j++) {
      const f = m.at((w - 1.44) * (j / (n - 1) - .5), 0, 1.74);
      f.turn([[.8,.74,color],[1.22,.74,color],[1.37,.54,color],[h-.51,.44,color],
        [h-.42,.6,color],[h-.15,.67,color]], 12, stucco);
      f.box(0, h - .074, 0, 1.43, .22, 1.43, color);
    }
    m.box(0, h + .39, 1, w + .74, .82, 3.7, color);
    const peak = eave + .194 * w;
    m.tri([-x,eave,2.88], [x,eave,2.88], [0,peak,2.88], tint(color, .78), stucco);
    for (const s of both) {
      m.quad([s*x,eave,-.91], [s*x,eave,2.89], [0,peak,2.89], [0,peak,-.91], slate, M.metal);
      line(m, [s*(x+.29),eave,2.94], [0,peak,2.94], .24, color);
    }
    orb(m, 0, eave + .069 * w, 2.96, .049 * w, .05 * w, gold, M.metal, .31);
  }

  function turret(m, r, h, wall, roof, cone, mat = rubble) {
    const skirt = tint(wall, .71);
    m.turn([[-.31,r*1.14,skirt],[.86,r*1.14,skirt],[1.48,r,wall],
      [h-.83,r,wall],[h-.31,r*1.13,wall],[h,r*1.14,skirt]], 16, mat, false);
    radial(m, 8, f => {
      for (let y = h - 2.68; y > 1.4; y -= 4.7) {
        face(f, 0, y, r+.007, r * .19, 1.54, ink);
        ledge(f, 0, y-.812, r-.083, r * .32, .12, .17, skirt);
      }
      if (!cone) f.box(0, h+.67, r*.94, r*.5, 1.36, .83, wall, mat);
    });
    if (cone) {
      m.turn([[h,r*1.27,roof],[h+.42,r*1.23,roof],[h+cone,.17,roof]], 16, tile, false);
      ball(m, 0, h+cone, 0, .29);
    }
  }

  function dome(m, r, h, color = gold, onion = false) {
    const shape = onion ? [[0,.66],[.12,.87],[.31,1],[.48,.91],[.69,.55],[.84,.21],[1,.048]]
      : [[0,1.04],[.18,1],[.46,.92],[.72,.71],[.91,.4],[1,.14]];
    m.turn(shape.map(([y,w]) => [h*y,r*w,color]), 20, M.metal);
    radial(m, 10, f => {
      for (let i = 1; i < shape.length; i++) {
        const point = ([y,w]) => [0,h*y,r*w];
        line(f, point(shape[i-1]), point(shape[i]), .076, tint(color, 1.31));
      }
    });
    m.rod([0,h,0], [0,h+1.93,0], .136, .068, gold, M.metal, 7);
    ball(m, 0, h+.27, 0, .34);
  }

  function clocktower(m, w, h, wall, roof, rise, top = "spire") {
    const z = w * .5;
    m.box(0, h*.5, 0, w, h, w, wall, stucco);
    for (const y of [.71, h*.48, h-w-.19, h-.17])
      m.box(0, y, 0, w+.62, .43, w+.62, trim);
    radial(m, 4, f => {
      dial(f.at(0, h-z-.14, z+.026), w*.288);
      for (const s of both) {
        ledge(f, s*(z-.25), h*.5, z, .36, h-.62, .15, trim);
        if (h > w * 2.3) arch(f, s*w*.172, h-w-5.01, z+.026, w*.19, 4.14, trim, ink);
      }
    });
    if (top === "spire") spire(m, h, .67*w, rise, roof);
    else if (top === "dome") dome(m.at(0,h,0), .69*w, rise, roof);
    else {
      hip(m, 0, h, 0, w+1, w+1, rise, .46*w, roof);
      pennant(m.at(0,h+rise,0), 2.71, roof);
    }
  }

  function towerGlass(m, w, d, floors, pane, ribs = trim) {
    const h = 2.86 * floors;
    m.box(0, h*.5, 0, w, h, d, pane, M.glass);
    for (let i = 1; i <= floors; i++) m.box(0, i*2.86, 0, w+.36, .31, d+.36, ribs, M.metal);
    for (const side of both) {
      const f = m.at(0,0,0,side < 0 ? Math.PI : 0);
      for (let j = -2; j <= 2; j++) {
        f.box((j-.5)*w*.2, h*.5, d*.5, .15, h, .32, ribs, M.metal);
        for (let a = 0; a < floors; a++)
          face(f, j*w*.2, (a+.56)*2.86, d*.5+.026, w*.137, 1.93,
            (j+2*a)%5 ? tint(pane, .76) : 0xffb358, 51);
      }
      f.box(w*.5, h*.5, d*.5, .15, h, .32, ribs, M.metal);
    }
    m.box(0, h+.76, 0, w*.5, 1.54, d*.56, slate, M.metal);
    return h;
  }

  // The gate and the three floating hazards carry the same miniature
  // silhouette. Each renderer fits it into the measured clearance envelope.
  function crest(kind, count, color, cap = gold) {
    return m => {
      if (kind === "wave") {
        for (const side of both)
          line(m,[side*2.7,0,-.3],[side*2.7,(count-1)*1.83+1.23,-.3],.19,ink);
        for (let j = 0; j < count; j++) {
          const at = i => [i-4, 1.28+j*1.83+.73*Math.sin(i*.94+j*.44), 0];
          for (let i = 0; i < 8; i++) line(m, at(i), at(i+1), .43, j%2 ? cap : color, M.paint);
        }
      } else if (kind === "sail") {
        m.box(0, .68, 0, 8, 1.26, 2.27, color, M.paint);
        for (let i = 0; i < count; i++) {
          const x = (i+.5-count/2)*7.3/count, h = 7.61-i*.84;
          line(m, [x,1,0], [x,h,0], .13, cap);
          for (const s of both) m.tri([x,1.74,.22], [x+s*3.1/count,1.74,.02], [x,h-.32,.22], s<0?cap:trim, M.fabric);
        }
      } else if (kind === "crown") {
        m.box(0, .62, 0, 7.93, 1.24, 2.56, color, M.paint);
        for (let i = 0; i < count; i++) {
          const h = 4.42 + Math.cos(i * 2.51) * .89;
          const x = (i+.5-count/2)*7.38/count;
          const f = m.at(x, 0, 0), r = 3.02/count;
          f.turn([[1,r,color],[h,r,color],[h+.23,1.24*r,cap],[h+2.35,.087,cap]], 7, M.paint, false);
          ball(f, 0, h+2.44, 0, .26);
        }
      } else {
        m.box(0, .28, 0, 2.71, .58, 1.41, color, M.paint);
        const hub = m.at(0, 4.1, 0);
        ring(hub, 0, 0, 0, 3.63, .34, color, M.paint);
        for (let i = 0; i < count; i++) {
          const a = i * TAU/count;
          line(hub, [0,0,0], [3.5*Math.sin(a),3.5*Math.cos(a),0], .21, cap);
        }
        ball(hub, 0, 0, 0, 1.04, color);
      }
    };
  }
  Object.assign(k.quarters, { block, portico, turret, dome, clocktower, towerGlass,
    crest, line, ball, pennant, gold, ink, copper, clay, glass });
})();
