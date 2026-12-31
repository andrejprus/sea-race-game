"use strict";

SeaRace.icon = (() => {
  // Each symbol uses the same 24 px grid, including the keyboard and touch HUD.
  const shapes = {
    hullDamage: '<path d="M2 9h20l-5 7H6L2 9Zm5 0 2-5h5l3 5M2 20q2-2 5 0t5 0 5 0 5 0"/>',
    engineDamage: '<path d="M6 8h3l2-2h5l2 4h3v7h-3l-2 2H9l-3-4ZM2 9v8m0-4h4m4-10h6m-3 0v3"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    knockout:
      '<path d="M3 5h18l-3 5H6Zm5 10 4 6 4-6M3 15h2m14 0h2"/><path d="M10 10v4l2 3 2-3v-4" fill="currentColor"/>',
    medal: '<circle cx="12" cy="15" r="6.5"/><path d="m8 10-5-8h6l3 5 3-5h6l-5 8M12 12l2 3-2 3-2-3Z"/>',
    trace: '<path d="M3 3v18h18M3 15l4-5 4 3 4-8 3 5 3-3"/>',
    stacks: '<path d="m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    magnify: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    move: '<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
    undo: '<path d="M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2"/>',
    redo: '<path d="m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2"/>',
    fit: '<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 12h8m-4-4v8"/>',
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
    steer: '<g fill="currentColor" stroke="none"><path d="M3 3h6l8 9-8 9H3l8-9z" opacity=".42"/><path d="M11 3h5l8 9-8 9h-5l8-9z"/></g>',
    gas: '<path fill="currentColor" stroke="none" d="m2 10 10-8 10 8v6L12 8 2 16zm0 8 10-8 10 8v5l-10-8-10 8z"/>',
    brake: '<path fill="currentColor" stroke="none" d="M2 3v6l10 8 10-8V3l-10 8zM3 19h18v3H3z"/>',
    launch: '<path stroke-width="2.6" d="M12 15V3m-7 7 7-7 7 7M2 20q2.5 2 5 0t5 0 5 0 5 0"/>',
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
    wind: '<path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3"/>',
    fog: '<path d="M4 10a4 4 0 0 1 4-4 5 5 0 0 1 10 1 3 3 0 0 1 3 3M2 13h12m4 0h4M5 17h17M2 21h7m4 0h6"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2m-6 16 3-2 3 2M4 10l3-1-1-4m12 14-1-4 3-1m0-4-3-1 1-4M6 19l1-4-3-1"/>',
    sunset: '<path d="M6 15a6 6 0 0 1 12 0M2 15h20M12 3v2M5 7l-2-2m16 2 2-2M5 18h14m-11 3h8"/>',
    heat: '<path d="M5 21c-6-5 5-9 0-14m7 14c-6-6 6-12 0-19m7 19c-6-5 5-9 0-14"/>',
    aurora: '<path d="M2 17c7-1 8-11 13-13 3-1-1 8 7 6M4 21c6-1 6-7 9-9 3 4 4 4 8 3M4 4v5M1.5 6.5h5"/>',
    moon: '<path d="M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11ZM18 3v6m-3-3h6"/>',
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
