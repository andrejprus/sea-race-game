(() => {
  "use strict";
  const k = SeaRace.sceneryKit;
  const { M, stream, mix } = k;
  const { ashlar, high, spot, riverside, neighborhoods, lakeside, pick, coat, adult,
    light, elm, leaves, landing, moor, blooms, atlas, both } = k.shore;

  // The axis is always measured in the original, forward direction. Reserve
  // a clear view of each building before the trees and terraces are placed.
  function square(world, fraction, radius) {
    for (let n = 0; n < 60; n++) {
      const along = fraction + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .006;
      const m = spot(world, along, world.waterWidth + radius + 16);
      if (!world.available(m, radius)) continue;
      world.occupy(m, radius, 1);
      return m;
    }
    throw new Error("No space for the waterfront in " + world.track.id);
  }

  function plaza(m, q, style, height) {
    const court = m.at(0, height, 0);
    court.box(0, -.18, 0, 50, .58, 24, 0xcbbba2, ashlar);
    for (const side of both) {
      const x = side * 22;
      light(court.at(x, .12, 9.4), 5.3);
      for (let j = 0; j < 3; j++) {
        const a = court.at(x, .13, -9 + 6 * j);
        a.box(0, .35, 0, 3.1, .7, 3.1, style.roof, ashlar);
        a.box(0, .73, 0, 2.8, .12, 2.8, 0x58683b, M.leaf);
        if (j === 1) elm(a, q, 7.8, 2.28, pick(q, leaves));
        else blooms(a.at(0, .76, 0), q, 1.21, style.accent, 36);
      }
      for (let j = 0; j < 4; j++)
        adult(court.at(side * q(6, 18), .11, q(9.7, 11.6), q(-1.6, 1.6)), q(1.59, 1.84), pick(q, coat));
    }
    return court.at(0, .11, 0);
  }

  function district(world, place, style) {
    const q = stream(world.seed + 641);
    const river = place.bank === "city";
    const beach = place.bank === "beach";
    const level = river ? high : beach ? 2.37 : 3.15;
    const site = square(world, place.at, 29);
    const stops = place.pieces.map((draw, i) => ({
      draw, m: square(world, [.353, .564, .809][i] + .016 * (i - 1), 18),
    }));
    const first = site.batch.count, moving = world.parts.length;
    place.build(plaza(site, q, style, level), q, world, style);
    SeaRace.scenicView?.landmark(world, site, first, moving);
    atlas.compose(world, site, place.view);
    for (const { draw, m } of stops) {
      m.box(0, level - .22, 0, 28, .54, 17, mix(style.ground, 0xe7d5be, .71), ashlar);
      draw(m.at(0, level + .05, 0), q, world, style);
    }

    // Keep near-shore vegetation below the sight line to the square.
    const plots = [site, ...stops.map(s => s.m)];
    const clear = p => plots.some(f => {
      const x = p.x - f.x, z = p.z - f.z;
      return Math.abs(x * f.c - z * f.s) < (f === site ? 29 : 16) &&
        Math.abs(x * f.s + z * f.c) < 49;
    });
    if (river) {
      riverside(world, { bridge: (x, z) => clear({ x, z }) });
      neighborhoods(world, { blocks: place.density, skip: clear });
    } else {
      lakeside(world, {
        level, beach, skip: (water, here) => clear(here),
        grass: style.ground, path: mix(style.ground, 0xffe6c6, .77),
        evergreen: place.gate === "timber" ? .79 : beach ? .51 : .29,
        trees: beach ? .35 : .65, town: place.density, rocksAt: beach ? .03 : .21,
      });
    }
    // A mooring follows the water sampled at its own position, including
    // during a rewind. Check both ends of the hull against the whole lap.
    for (const [j, t] of [.065, .292, .482, .691, .904].entries()) {
      const dock = spot(world, t, world.waterWidth + 4.04);
      if (clear(dock)) continue;
      const water = dock.at(0, 0, j % 2 ? 1.31 : 0);
      if (![0, -6, 6].every(x => {
        const p = water.at(x, 0, 0);
        return world.clearance(p.x, p.z) > 2.26;
      })) continue;
      if (j % 2) moor(world, water.at(0, 0, 0, 1.56), q, style.accent, style.roof);
      else landing(world, water, q, 1);
    }
    if (place.sky) k.balloon(world, world.frame(world.track.length * place.sky).at(0, 9, 0), style.accent, .5);
  }

  // Register each city with the same physical obstacle, start gate,
  // preview and shoreline builders as the rest of the atlas.
  function add(id, bank, gate, reef, colors, dimensions, stations, stops, mark, build, options = {}) {
    const [accent, roof, ground] = colors;
    const [radius, top, relief] = dimensions;
    const style = { accent, roof, ground, radius, top, stations };
    SeaRace.places.sites[id] = style;
    SeaRace.coasts.styles[id] = {
      gate, reef, relief,
      stone: mix(ground, 0x887163, .65), foliage: mix(ground, 0x204a39, .58),
      skyline: ["pine", [5, 16]],
    };
    const pieces = stops.split(" ").map(kind => k.quarters.stops[kind]);
    // At open ports the regular world builder reserves separate quays and
    // a shipping lane. The inland circuits have two continuous banks.
    if (options.port) {
      k.destinations[id] = options.port;
      atlas.add(id, {
        barrier: mark, emblem: mark, view: options.view,
        main(m, q, world) {
          const dock = atlas.pad(m, q, world, { kind: "quay", r: 21.7, h: 2.31, ratio: .85 });
          build(dock, q, world, style);
          for (const side of both) {
            light(dock.at(side * 14, 0, 12), 5.7);
            for (let i = 0; i < 4; i++) adult(dock.at(side * q(4, 12), 0, 13, q(-1, 1)), 1.73, pick(q, coat));
          }
        },
        shore(m, q, i, world) {
          const base = atlas.pad(m, q, world, { kind: "quay", r: 14.6, h: 1.58, ratio: .85 });
          pieces[i](base, q, world, style);
        },
      });
    } else {
      k.fittings.barriers[id] = mark;
      k.emblems.models[id] = s => mark(s.m);
      const place = { at: .16, density: .6, ...options, bank, gate, build, pieces };
      k.shore.cities[id] = world => district(world, place, style);
    }
  }
  k.quarters = { add, stops: {} };
})();
