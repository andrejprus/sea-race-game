// Closed courses in metres. The three collinear points around index zero
// give the starting grid and the finish straight the same heading either way.
(() => {
  "use strict";

  // [public name, location key, initial weather, channel half-width, control points]
  // Points are the cage of a periodic cubic B-spline, so the racing line rounds
  // each corner inside its handles. The first turn alternates between courses.
  const courses = [
    [
      "Бухта дракона",
      "karst",
      "clear",
      18,
      [
        [104, 0],
        [104, 89],
        [35, 122],
        [-55, 116],
        [-123, 61],
        [-104, 4],
        [-62, -37],
        [-64, -114],
        [34, -128],
        [104, -85],
      ],
    ],
    [
      "Коралловые рифы",
      "coral",
      "breeze",
      18.5,
      [
        [-128, 0],
        [-128, 85],
        [-46, 113],
        [13, 61],
        [83, 91],
        [153, 55],
        [137, -36],
        [66, -112],
        [-15, -94],
        [-77, -122],
        [-128, -66],
      ],
    ],
    [
      "Лазурная гавань",
      "harbor",
      "sunset",
      17,
      [
        [135, 0],
        [135, 101],
        [54, 126],
        [21, 64],
        [-57, 67],
        [-146, 70],
        [-160, -42],
        [-99, -114],
        [-10, -118],
        [48, -122],
        [135, -97],
      ],
    ],
    [
      "Мангровые протоки",
      "mangrove",
      "rain",
      15.5,
      [
        [-142, 0],
        [-142, 79],
        [-94, 148],
        [-19, 122],
        [17, 51],
        [79, 58],
        [153, 71],
        [173, -25],
        [117, -92],
        [57, -65],
        [-4, -45],
        [-60, -136],
        [-142, -99],
      ],
    ],

    [
      "Красный каньон",
      "canyon",
      "heat",
      16,
      [
        [133, 0],
        [133, 76],
        [67, 151],
        [-18, 117],
        [-60, 52],
        [-163, 37],
        [-168, -38],
        [-107, -91],
        [-16, -89],
        [37, -158],
        [133, -105],
      ],
    ],
    [
      "Золотые дюны",
      "dunes",
      "wind",
      17,
      [
        [-183, 0],
        [-183, 87],
        [-102, 124],
        [-49, 88],
        [7, 136],
        [82, 115],
        [160, 56],
        [199, -3],
        [147, -64],
        [73, -60],
        [41, -140],
        [-34, -123],
        [-78, -82],
        [-183, -78],
      ],
    ],
    [
      "Сосновый пролив",
      "pine",
      "fog",
      15,
      [
        [89, 0],
        [89, 86],
        [132, 154],
        [57, 209],
        [-28, 163],
        [-27, 74],
        [-83, 6],
        [-138, -51],
        [-108, -141],
        [-21, -193],
        [85, -174],
        [89, -88],
      ],
    ],
    [
      "Гранитный фьорд",
      "fjord",
      "storm",
      14.5,
      [
        [-110, 0],
        [-110, 91],
        [-100, 175],
        [-28, 210],
        [33, 155],
        [19, 55],
        [68, 11],
        [134, -61],
        [101, -151],
        [45, -216],
        [-46, -173],
        [-25, -100],
        [-110, -70],
      ],
    ],

    [
      "Ледяные врата",
      "ice",
      "snow",
      15.5,
      [
        [170, 0],
        [170, 78],
        [114, 152],
        [31, 129],
        [-16, 63],
        [-100, 131],
        [-166, 100],
        [-157, 21],
        [-100, -23],
        [-136, -106],
        [-60, -142],
        [11, -105],
        [98, -125],
        [170, -94],
      ],
    ],
    [
      "Китовый залив",
      "whaling",
      "fog",
      16,
      [
        [-145, 0],
        [-145, 111],
        [-57, 157],
        [35, 155],
        [125, 91],
        [178, 14],
        [137, -56],
        [50, -22],
        [8, -90],
        [-28, -181],
        [-120, -154],
        [-145, -87],
      ],
    ],
    [
      "Остров вулкана",
      "volcano",
      "sunset",
      16.5,
      [
        [136, 0],
        [136, 76],
        [59, 99],
        [21, 167],
        [-62, 187],
        [-129, 128],
        [-105, 47],
        [-190, -13],
        [-148, -108],
        [-64, -137],
        [22, -178],
        [111, -143],
        [136, -76],
      ],
    ],
    [
      "Северное сияние",
      "aurora",
      "aurora",
      14,
      [
        [-180, 0],
        [-180, 83],
        [-106, 103],
        [-34, 45],
        [29, 117],
        [106, 136],
        [167, 92],
        [131, 22],
        [188, -48],
        [145, -116],
        [49, -93],
        [-10, -114],
        [-79, -71],
        [-180, -72],
      ],
    ],

    [
      "Солнечная марина",
      "marina",
      "breeze",
      15,
      [
        [172, 0],
        [172, 102],
        [94, 147],
        [-2, 128],
        [-78, 162],
        [-170, 116],
        [-167, 37],
        [-82, -4],
        [-126, -85],
        [-46, -169],
        [25, -121],
        [80, -86],
        [172, -76],
      ],
    ],
    [
      "Стальной порт",
      "industrial",
      "rain",
      14.5,
      [
        [-155, 0],
        [-155, 112],
        [-91, 139],
        [-30, 94],
        [15, 54],
        [96, 115],
        [167, 98],
        [172, 7],
        [145, -79],
        [48, -54],
        [1, -133],
        [-80, -163],
        [-155, -111],
      ],
    ],
    [
      "Неоновый рейд",
      "neon",
      "night",
      13.5,
      [
        [143, 0],
        [143, 89],
        [94, 151],
        [20, 118],
        [-47, 123],
        [-115, 163],
        [-166, 96],
        [-108, 26],
        [-166, -52],
        [-144, -126],
        [-57, -150],
        [5, -66],
        [87, -134],
        [143, -87],
      ],
    ],
    [
      "Океанский финал",
      "stadium",
      "storm",
      14,
      [
        [-168, 0],
        [-168, 83],
        [-111, 127],
        [-54, 83],
        [5, 135],
        [88, 149],
        [144, 96],
        [88, 19],
        [180, -34],
        [147, -99],
        [76, -150],
        [6, -95],
        [-57, -141],
        [-137, -117],
        [-168, -72],
      ],
    ],
  ];

  const tracks = courses.map(([name, biome, weather], index) => ({
    index,
    id: biome,
    name,
    biome,
    weather,
  }));

  function sample(points, i, t) {
    const n = points.length;
    const a = points[(i + n - 1) % n],
      b = points[i];
    const c = points[(i + 1) % n],
      d = points[(i + 2) % n];
    const u = 1 - t;
    const value = (j) =>
      (a[j] * u ** 3 +
        b[j] * (4 - 6 * t * t + 3 * t ** 3) +
        c[j] * (4 - 6 * u * u + 3 * u ** 3) +
        d[j] * t ** 3) /
      6;
    const slope = (j) =>
      (u * u * (b[j] - a[j]) + (1 + 2 * t * u) * (c[j] - b[j]) + t * t * (d[j] - c[j])) * 0.5;
    const bend = (j) => u * (a[j] - 2 * b[j] + c[j]) + t * (b[j] - 2 * c[j] + d[j]);
    const dx = slope(0),
      dz = slope(1);
    const speed = Math.hypot(dx, dz);
    return {
      x: value(0),
      z: value(1),
      fx: dx / speed,
      fz: dz / speed,
      curvature: (dx * bend(1) - dz * bend(0)) / speed ** 3,
    };
  }

  // Convert the irregular spline parameter to physical distance once. A dense
  // uniform table keeps projection, opponents and scenery queries constant time.
  function compile(points) {
    const steps = 192;
    const samples = [];
    let length = 0;
    for (let i = 0; i <= points.length * steps; ++i) {
      const p = sample(points, Math.floor(i / steps) % points.length, (i % steps) / steps);
      const prev = samples[i - 1];
      if (prev) length += Math.hypot(p.x - prev.x, p.z - prev.z);
      samples.push({ ...p, distance: length });
    }

    const count = Math.ceil(length * 2);
    const frames = [];
    for (let i = 0, j = 0; i < count; ++i) {
      const distance = (i * length) / count;
      while (samples[j + 1].distance < distance) ++j;
      const a = samples[j],
        b = samples[j + 1];
      const t = (distance - a.distance) / (b.distance - a.distance);
      const param = (j + t) / steps;
      frames.push(sample(points, Math.floor(param), param % 1));
    }
    frames.push(frames[0]);
    return { frames, length, count };
  }

  const compiled = [];
  function createTrack(index, reverse = false) {
    if (!Number.isInteger(index) || !tracks[index]) throw new RangeError("Unknown track");
    const [, , , width, points] = courses[index];
    const { frames, count, length } = (compiled[index] ??= compile(points));
    const direction = reverse ? -1 : 1;

    // Right is [-cos(yaw), sin(yaw)]. Positive curvature is a right turn.
    // d may be negative on the grid or increase through any number of laps.
    function path(d, lane = 0) {
      const laps = (direction * d) / length;
      const position = (laps - Math.floor(laps)) * count;
      const i = Math.min(count - 1, Math.floor(position));
      const a = frames[i],
        b = frames[i + 1];
      const t = position - i;
      const dx = a.fx + (b.fx - a.fx) * t;
      const dz = a.fz + (b.fz - a.fz) * t;
      const inv = direction / Math.sqrt(dx * dx + dz * dz);
      const fx = dx * inv,
        fz = dz * inv;
      return {
        x: a.x + (b.x - a.x) * t - fz * lane,
        z: a.z + (b.z - a.z) * t + fx * lane,
        fx,
        fz,
        rx: -fz,
        rz: fx,
        yaw: Math.atan2(fx, fz),
        curvature: direction * (a.curvature + (b.curvature - a.curvature) * t),
      };
    }

    // The orange buoys mark the official course. Water remains navigable on
    // both sides, so banks and boat traffic need the wider footprint.
    const runoff = 30;
    const track = { ...tracks[index], reverse, width, runoff, waterWidth: width + runoff, length, path };
    if (globalThis.SeaRace.ramps) track.ramps = globalThis.SeaRace.ramps.layout(track);
    return track;
  }

  Object.assign(globalThis.SeaRace, { tracks, createTrack });
})();
