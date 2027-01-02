"use strict";

// Keep the map oriented like the HUD. Scale both attempts together so
// that genuine differences in entry, drift and exit lines remain visible.
SeaRace.LapMap = class LapMap {
  constructor({ track, trace, previous, profile }) {
    const center = trace.times.map((_, i) => track.path(trace.at(i)));
    const side = track.plan && SeaRace.VenueUI.known(track.venue, profile)
      ? SeaRace.VenueUI.lines(track).branch : [];
    const bounds = center.concat(
      side,
      trace.points,
      previous?.trace.points || [],
      trace.flights.map((f) => f.land),
    );
    const xs = bounds.map((p) => p.x),
      zs = bounds.map((p) => p.z);
    const left = Math.min(...xs),
      right = Math.max(...xs),
      low = Math.min(...zs),
      high = Math.max(...zs);
    const scale = Math.min(208 / (right - left), 150 / (high - low));
    this.project = ({ x, z }) => [
      120 - (x - (right + left) / 2) * scale,
      90 - (z - (high + low) / 2) * scale,
    ];
    this.center = center.map(this.project);
    this.side = side.map(this.project);
    this.path = trace.points.map(this.project);
    this.old = previous?.trace.points.map(this.project);
    this.pins = trace.flights.map((f) => this.project(f.land));
  }

  draw() {
    const points = (pairs) => pairs.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ");
    const step = SeaRace.DriveTrace.perSector;
    const sections = [0, 1, 2].map((n) => points(this.path.slice(n * step, (n + 1) * step + 1)));
    const [x, y] = this.path.at(-1);
    const label = "Траектория заезда" + (this.old ? " и пунктир прошлого заезда" : "");
    return `<svg viewBox="0 0 240 180" class="lap-route" role="img" aria-label="${label}">
      <polyline class="lap-border" points="${points(this.center)}"/>
      ${this.side.length ? `<polyline class="lap-border" stroke-dasharray="4 2" points="${points(this.side)}"/>` : ""}
      ${sections.map((line) => `<polyline class="course-piece" points="${line}"/>`).join("")}
      ${this.old ? `<polyline class="course-old" points="${points(this.old)}"/>` : ""}
      <circle cx="${x}" cy="${y}" r="4" fill="white"/>
      ${this.pins.map(([x, y], i) => `<path class="course-landing" data-pin="${i}" transform="translate(${x} ${y})" d="M0 -7L7 0 0 7 -7 0Z"/>`).join("")}
      <circle class="course-point" r="6.5" stroke="#06172a" stroke-width="2.5" fill="#ffb745"/>
    </svg>`;
  }

  locate(event, svg) {
    const transform = svg.getScreenCTM();
    if (!transform) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
    const distance = ([x, y]) => (x - p.x) ** 2 + (y - p.y) ** 2;
    const pin = this.pins.findIndex((pos) => distance(pos) <= 8 * 8);
    if (pin >= 0) return { pin };
    let index = 0,
      dist = Infinity;
    this.path.forEach((point, i) => {
      const d = distance(point);
      if (d < dist) {
        index = i;
        dist = d;
      }
    });
    return { index };
  }
};
