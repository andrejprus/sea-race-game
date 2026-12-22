"use strict";

SeaRace.icon = (() => {
  // Each symbol uses the same 24 px grid, including the keyboard and touch HUD.
  const shapes = {
    trace: '<path d="M3 3v18h18M3 15l4-5 4 3 4-8 3 5 3-3"/>',
    stacks: '<path d="m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    edit: '<path d="m4 15 11-11 5 5L9 20l-6 1 1-6Zm9-9 5 5M14 21h7"/>',
    helmet: '<path d="M4 20v-6a9 9 0 0 1 17-5L11 10l3 5h7v4l-10 2Z"/><circle cx="8" cy="12" r="1.2"/>',
    screen:
      '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M5 11h3l2-4 3 8 2-4h4m-7 7v3m-4 0h8"/>',
    trophy:
      '<path d="M7 3h10v5c0 3-2 7-5 7s-5-4-5-7V3Zm5 12v5m-4 1h8M7 5H3c0 5 1 7 6 7m8-7h4c0 5-1 7-6 7"/>',
    flag: '<path d="M4 22V4m1 1c5-5 9 4 16-1v11c-7 5-11-4-16 1"/><path stroke-width="0" fill="currentColor" d="M5 5l4-1v4H5zm4 3 4 1v4l-4-1zm4-3 4 1v4l-4-1zm4 5 4-2v4l-4 2zM5 12h4v3l-4 1zm8 1 4 1v3l-4-1z"/>',
    clock: '<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4"/>',
    garage: '<path d="m2 9 10-6 10 6v12H2V9Zm4 12V10h12v11M7 14h10M7 17h10"/>',
    stats: '<path d="M4 21V10h4v11m2 0V3h4v18m2 0V7h4v14M2 21h20"/>',
    keys: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5.5 9h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1M5.5 12h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1M8 15.5h8"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    close: '<path d="m5 5 14 14m0-14L5 19"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    next: '<path d="m5 5 6 7-6 7m8-14 6 7-6 7" stroke-width="3"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    reverse: '<path d="M4 8h16l-5-5m5 13H4l5 5"/>',
    up: '<path d="M12 21V3m-7 7 7-7 7 7"/>',
    down: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
    jump: '<path d="m4 10 8-7 8 7M12 4v12M4 21h16"/>',
    turn: '<path d="M6 22v-8a7 7 0 0 1 7-7h8m-6-5 6 5-6 5"/>',
    bolt: '<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
    audio: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0c2 2 2 4 0 6m3-9c4 3 4 9 0 12"/>',
    muted: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
    settings:
      '<path d="m10 2-.6 2.4-2.1 1.2-2.4-.7-2 3.6L4.6 10v3.7l-1.7 1.7 2 3.6 2.5-.7 2 1.3.6 2.4h4l.6-2.4 2.1-1.3 2.4.7 2-3.6-1.7-1.7v-3.6l1.7-1.6-2-3.6-2.4.7-2.1-1.2L14 2Z"/><circle cx="12" cy="12" r="3.3"/>',
    full: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    exit: '<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    play: '<path d="m6 3 15 9-15 9Z" fill="currentColor" />',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M2 12h2m4-8L6 2m10 2 2-2M12 2v2m8 8h2M4.5 5l1 1m13 0 1-1M12 20v2m-6-4-1 1m13-1 1 1"/>',
    cloud: '<path d="M7 17a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 0 1-1 8H7ZM7 20h.1m5 0h.1m5 0h.1"/>',
    wave: '<path d="M2 7q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 17q2 2 5 0t5 0 5 0 5 0"/>',
    camera:
      '<rect x="2" y="7" width="20" height="14" rx="3"/><circle cx="12" cy="14" r="4"/><path d="m7 7 2-4h6l2 4"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    updates: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2"/>',
  };
  return (key, size = 24) =>
    `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${shapes[key] || ""}</svg>`;
})();
