"use strict";

// Equal stations along the course, not equal amounts of elapsed time.
// This puts two different runs over the same bends on the chart.
SeaRace.DriveTrace = class DriveTrace {
  static intervals = 180;
  static perSector = this.intervals / 3;

  constructor(length, player) {
    this.start = player.progress;
    this.length = length;
    this.times = [0];
    this.speeds = [0];
    this.x = player.x;
    this.z = player.z;
    this.points = [{ x: this.x, z: this.z }];
    this.flights = [];
    this.takeoff = null;
    this.progress = player.progress;
    this.speed = 0;
    this.time = 0;
  }
  at(i) {
    return this.start + ((this.length - this.start) * i) / SeaRace.DriveTrace.intervals;
  }
  index(progress) {
    return ((progress - this.start) * SeaRace.DriveTrace.intervals) / (this.length - this.start);
  }
  // Match a ramp's two physics events. Returning to the track, reversing
  // over old ground and driving off the edge cannot create a new jump.
  flight(race, player) {
    const { x, z, progress } = player;
    if (player.returnAt != null) {
      this.takeoff = null;
      while (this.flights.length && this.flights.at(-1).land.i > this.index(player.returnAt))
        this.flights.pop();
      return;
    }
    for (const ev of race.events) {
      if (ev.type === "recover") this.takeoff = null;
      if (ev.ramp == null || (ev.type !== "jump" && ev.type !== "land")) continue;
      const i = this.index(progress);
      const forward =
        progress > this.progress && i > this.times.length - 1 && i < SeaRace.DriveTrace.intervals;
      const point = { i, x, z, speed: player.speed * 3.6, time: race.time };
      if (ev.type === "jump") {
        this.takeoff = forward ? { ramp: ev.ramp, point } : null;
      } else {
        const from = this.takeoff;
        this.takeoff = null;
        if (
          !forward ||
          from?.ramp !== ev.ramp ||
          from.point.i >= i ||
          this.flights.some((f) => f.ramp === ev.ramp)
        )
          continue;
        this.flights.push({
          ramp: ev.ramp,
          start: from.point,
          land: point,
          // Use the two recorded hull origins. Contact can still change
          // the hull pose around its centre of mass during the landing tick.
          distance: Math.hypot(point.x - from.point.x, point.z - from.point.z),
          air: ev.air,
        });
      }
    }
  }

  // Sample on the physics clock. A missed gate can invalidate part of
  // the path. Don't award its splits until that stretch is driven again.
  step(race) {
    const player = race.racers[0];
    const { intervals } = SeaRace.DriveTrace;
    const progress =
      player.returnAt == null ? player.progress : Math.min(player.progress, player.returnAt);
    const speed = player.speed * 3.6;
    if (player.returnAt != null || race.events.length) this.flight(race, player);
    if (player.returnAt != null) {
      while (this.times.length > 1 && this.at(this.times.length - 1) > player.returnAt) {
        this.times.pop();
        this.speeds.pop();
        this.points.pop();
      }
    } else if (progress > this.progress) {
      while (this.times.length < intervals) {
        const station = this.at(this.times.length);
        if (progress < station) break;
        const t = Math.max(0, (station - this.progress) / (progress - this.progress));
        this.times.push(this.time + (race.time - this.time) * t);
        this.speeds.push(this.speed + (speed - this.speed) * t);
        this.points.push({ x: this.x + (player.x - this.x) * t, z: this.z + (player.z - this.z) * t });
      }
    }
    // Only the race judge can award the last point. Its timestamp already
    // includes the fraction of the tick at which the bow crossed the line.
    if (race.finished && this.times.length === intervals) {
      this.times.push(race.time);
      this.speeds.push(speed);
      this.points.push({ x: player.x, z: player.z });
    }
    this.x = player.x;
    this.z = player.z;
    this.progress = progress;
    this.speed = speed;
    this.time = race.time;
  }
  // Add exact takeoff and landing points between regular stations for
  // the graph. The three timed sectors still end at stations 60/120/180.
  get samples() {
    const row = this.times.map((time, i) => ({ i, time, speed: this.speeds[i], ...this.points[i] }));
    for (const { start, land } of this.flights) row.push(start, land);
    return row.sort((a, b) => a.i - b.i);
  }
  reading(i) {
    if (Number.isInteger(i)) return { time: this.times[i], speed: this.speeds[i], ...this.points[i] };
    // A landing can be between two sampling stations. Compare the other
    // lap there, not a few metres before or after.
    const samples = this.samples;
    const end = samples.findIndex((p) => p.i >= i);
    const a = samples[end - 1],
      b = samples[end];
    const t = (i - a.i) / (b.i - a.i);
    const mix = (key) => a[key] + (b[key] - a[key]) * t;
    return { time: mix("time"), speed: mix("speed"), x: mix("x"), z: mix("z") };
  }
  // Subtract the displayed crossing times so that the three entries
  // add up to the same hundredth as the race timer.
  hundredths(i) {
    return Math.floor(this.times[i] * 100 + 1e-6);
  }
  split(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.completed) return null;
    const first = index * SeaRace.DriveTrace.perSector;
    const last = first + SeaRace.DriveTrace.perSector;
    return this.hundredths(last) - this.hundredths(first);
  }
  get completed() {
    return Math.floor((this.times.length - 1) / SeaRace.DriveTrace.perSector);
  }
};
