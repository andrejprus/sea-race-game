"use strict";

// Pairs 001–100 / 101–200 and 201–210 / 211–220 share a course.
// Visit each course once per half of the deck, then use its other photograph.
SeaRace.covers = (() => {
  // Each row gives the stern, the bow and the leftmost part of the hull
  // as percentages of the photo. The first row is the fallback.
  const wake = [
    [94, 67, 30, 88, 11],
    [85, 65, 29, 83, 12], [91, 69, 26, 81, 17], [20, 67, 85, 75, 18], [13, 77, 82, 85, 8], [92, 64, 32, 84, 22],
    [94, 65, 30, 72, 20], [30, 69, 85, 80, 26], [90, 76, 25, 86, 10], [18, 70, 76, 81, 13], [92, 70, 30, 74, 19],
    [91, 62, 28, 89, 16], [13, 68, 78, 79, 9], [17, 70, 76, 81, 8], [94, 69, 29, 82, 16], [90, 68, 26, 87, 12],
    [21, 72, 73, 78, 17], [87, 69, 25, 87, 13], [16, 70, 79, 78, 12], [88, 71, 29, 79, 14], [89, 71, 27, 86, 13],
    [15, 71, 79, 82, 12], [88, 68, 29, 82, 14], [89, 69, 23, 84, 13], [26, 65, 88, 76, 23], [90, 74, 28, 82, 11],
    [13, 74, 75, 84, 7], [91, 79, 25, 83, 16], [18, 74, 66, 84, 12], [87, 68, 33, 85, 12], [16, 70, 79, 82, 14],
    [28, 63, 85, 76, 26], [90, 72, 29, 82, 17], [17, 75, 78, 87, 12], [88, 68, 34, 79, 21], [14, 71, 76, 81, 5],
    [90, 69, 35, 80, 17], [27, 66, 84, 91, 23], [91, 73, 37, 85, 17], [16, 74, 74, 83, 11], [92, 71, 30, 65, 23],
    [19, 70, 72, 86, 16], [92, 70, 34, 77, 19], [20, 73, 79, 82, 13], [89, 73, 33, 82, 14], [13, 65, 77, 80, 6],
    [92, 69, 32, 78, 22], [10, 69, 70, 85, 2], [92, 75, 29, 80, 18], [86, 69, 20, 86, 8], [13, 78, 74, 85, 8],
    [20, 73, 83, 82, 11], [89, 71, 33, 85, 16], [30, 74, 84, 85, 29], [85, 59, 32, 78, 5], [16, 70, 68, 84, 9],
    [91, 77, 30, 88, 19], [17, 74, 85, 88, 14], [90, 74, 28, 78, 15], [28, 70, 88, 77, 25], [89, 71, 27, 81, 14],
    [13, 72, 79, 85, 9], [89, 73, 32, 79, 16], [86, 65, 32, 74, 16], [31, 66, 86, 90, 27], [93, 71, 29, 86, 12],
    [90, 74, 26, 82, 14], [15, 72, 70, 82, 11], [23, 71, 73, 82, 18], [87, 71, 35, 82, 19], [26, 70, 85, 83, 20],
    [87, 70, 34, 78, 16], [16, 63, 77, 77, 15], [89, 70, 23, 84, 6], [18, 75, 70, 78, 12], [90, 65, 33, 84, 15],
    [16, 75, 72, 85, 10], [91, 66, 34, 80, 14], [22, 71, 76, 83, 15], [93, 66, 35, 82, 17], [13, 74, 73, 81, 5],
    [88, 71, 27, 82, 12], [8, 71, 75, 84, 1], [10, 69, 82, 84, 4], [92, 75, 36, 83, 20], [14, 75, 76, 86, 7],
    [89, 66, 33, 79, 14], [28, 64, 84, 83, 23], [91, 73, 21, 86, 3], [19, 67, 83, 77, 15], [91, 73, 32, 82, 18],
    [90, 72, 33, 79, 18], [15, 71, 75, 81, 7], [25, 61, 73, 78, 20], [87, 72, 33, 86, 12], [23, 73, 83, 84, 19],
    [16, 69, 73, 80, 10], [88, 63, 29, 75, 12], [25, 61, 85, 89, 18], [91, 71, 39, 85, 21], [12, 78, 75, 89, 9],
    [20, 64, 73, 79, 13], [25, 72, 74, 76, 14], [88, 77, 25, 84, 6], [92, 77, 30, 86, 16], [19, 75, 71, 85, 10],
    [10, 69, 71, 80, 5], [88, 69, 31, 80, 11], [30, 68, 84, 89, 27], [90, 66, 30, 82, 12], [19, 70, 76, 81, 14],
    [16, 70, 71, 82, 10], [94, 67, 31, 79, 18], [87, 70, 27, 81, 16], [19, 78, 73, 80, 13], [21, 62, 81, 80, 8],
    [91, 70, 35, 76, 20], [12, 70, 76, 81, 6], [90, 69, 29, 85, 21], [23, 73, 77, 84, 16], [17, 70, 72, 81, 11],
    [89, 70, 27, 80, 15], [17, 74, 75, 85, 8], [22, 62, 81, 78, 18], [92, 69, 32, 86, 12], [13, 69, 78, 82, 7],
    [89, 74, 28, 83, 6], [12, 77, 73, 84, 6], [87, 64, 33, 79, 18], [16, 72, 77, 89, 12], [91, 61, 34, 78, 20],
    [88, 76, 31, 81, 13], [17, 70, 72, 80, 10], [89, 71, 35, 88, 15], [9, 70, 79, 84, 8], [90, 72, 30, 82, 12],
    [16, 76, 72, 79, 11], [86, 69, 25, 80, 15], [17, 74, 75, 80, 9], [92, 70, 31, 83, 14], [37, 67, 80, 76, 35],
    [90, 75, 29, 84, 15], [17, 68, 79, 78, 14], [90, 67, 28, 86, 18], [23, 73, 76, 83, 14], [89, 66, 34, 79, 16],
    [17, 70, 70, 78, 12], [86, 60, 33, 79, 17], [17, 70, 71, 78, 13], [15, 73, 74, 80, 8], [90, 65, 32, 83, 15],
    [87, 71, 28, 83, 13], [9, 67, 75, 78, 3], [90, 70, 32, 81, 18], [14, 74, 76, 82, 6], [89, 71, 29, 75, 14],
    [20, 71, 76, 82, 15], [88, 75, 34, 89, 19], [18, 73, 76, 86, 9], [88, 71, 32, 80, 17], [33, 65, 80, 86, 28],
    [88, 69, 33, 82, 12], [13, 68, 76, 83, 4], [13, 72, 74, 79, 6], [92, 77, 30, 81, 21], [18, 68, 75, 79, 15],
    [17, 75, 76, 85, 12], [89, 76, 33, 77, 25], [89, 68, 33, 79, 16], [11, 72, 70, 85, 5], [89, 71, 30, 88, 16],
    [20, 70, 76, 90, 14], [92, 70, 32, 77, 16], [17, 70, 77, 84, 10], [87, 69, 32, 81, 18], [10, 69, 79, 82, 1],
    [89, 74, 35, 83, 19], [12, 69, 77, 85, 6], [91, 75, 28, 87, 6], [33, 68, 79, 91, 27], [89, 71, 36, 79, 20],
    [19, 75, 74, 77, 14], [88, 67, 32, 88, 9], [90, 70, 30, 80, 10], [20, 75, 74, 83, 10], [91, 69, 31, 79, 15],
    [12, 72, 77, 82, 7], [90, 70, 30, 81, 15], [12, 64, 76, 79, 10], [92, 69, 29, 84, 22], [14, 67, 72, 78, 11],
    [17, 73, 62, 84, 11], [92, 77, 36, 86, 21], [90, 72, 26, 83, 12], [19, 66, 79, 77, 16], [88, 71, 33, 83, 12],
    [89, 71, 25, 86, 4], [15, 73, 69, 85, 6], [85, 73, 36, 79, 18], [13, 73, 65, 84, 7], [91, 70, 33, 81, 16],
    [85, 65, 32, 80, 11], [17, 70, 76, 81, 15], [94, 66, 33, 80, 18], [7, 66, 76, 82, 5], [90, 67, 33, 75, 15],
    [13, 74, 75, 82, 10], [90, 65, 34, 78, 17], [17, 67, 74, 77, 10], [90, 65, 29, 82, 6], [10, 71, 73, 83, 8],
    [15, 62, 74, 79, 12], [94, 68, 27, 88, 6], [18, 68, 79, 80, 15], [92, 64, 32, 78, 16], [12, 65, 72, 79, 11],
    [94, 65, 36, 81, 21], [11, 68, 70, 79, 10], [91, 68, 31, 79, 17], [8, 71, 77, 80, 3], [90, 67, 35, 79, 20],
  ];
  const count = 220;
  const ids = Array.from({ length: count }, (_, i) => i + 1);
  const lithuania = ids.slice(200);
  const course = id => id > 200 ? 100 + (id - 201) % 10 : (id - 1) % 100;

  function history(key, series) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw || raw.length > 4 * series.length + 1) return [];
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || data.length > series.length ||
          !data.every(n => Number.isInteger(n) && n >= series[0] && n <= count) ||
          new Set(data).size !== data.length) return [];
      const first = data.slice(0, series.length / 2);
      if (new Set(first.map(course)).size === first.length) return data;
    } catch (error) {
      if (error instanceof SyntaxError) return [];
      // Storage can be blocked even for reads in a local file or a WebView.
      return null;
    }
    return [];
  }

  // A numbered link starts its own tour. Blocked storage also falls back to
  // keeping one tour in the tab, without touching the player's saved sequence.
  let tabHistory;
  function pick(current) {
    const photo = typeof location !== "undefined" ? new URLSearchParams(location.search).get("photo") : null;
    const requested = /^[0-9]{1,3}$/.test(photo) && Number(photo) <= count ? Number(photo) : 0;
    // No frame yet means a first attempt or a timeout. Frame zero is the
    // WebP fallback, so a broken deep link must let the tour continue.
    if (current === undefined) {
      tabHistory = requested ? [requested] : null;
      if (requested) return requested;
    }
    const series = photo === "lt" || requested > 200 ? lithuania : ids;
    const key = series === ids ? "sea-stack-sprint.covers.v1" : "sea-stack-sprint.covers.lt.v1";
    const saved = tabHistory ?? history(key, series);
    const shown = saved ?? [];
    const previous = course(current || requested || shown[shown.length - 1]);
    // Introduce the new host once, including on an existing 200-photo install.
    const debut = series === ids && saved && !current && !shown.some(id => id > 200);
    if (shown.length === series.length) shown.length = 0;
    const first = shown.length < series.length / 2;
    const used = new Set(first ? shown.map(course) : shown);
    const pool = (debut ? lithuania : series).filter(id =>
      course(id) !== previous && !used.has(first ? course(id) : id));
    // Another tab can have advanced the sequence since we showed this frame.
    if (!pool.length) {
      shown.length = 0;
      pool.push(...series.filter(id => course(id) !== previous));
    }
    const id = pool[Math.floor(Math.random() * pool.length)];
    const next = [...shown, id];
    if (!tabHistory && saved) {
      try {
        localStorage.setItem(key, JSON.stringify(next));
        return id;
      } catch {
        // Reads can still succeed when writes are blocked or the quota is full.
      }
    }
    tabHistory = next;
    return id;
  }

  return { count, pick, wake, course };
})();
