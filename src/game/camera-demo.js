"use strict";

// A repeatable solo run. Only the rider and craft come from the player.
// The water, controls, chase springs and wake never belong to the paused race.
SeaRace.CameraDemo = class CameraDemo {
  constructor({ vehicle, tuning, gear, look, helmetFit, riderMass }) {
    this.config = {
      vehicle, tuning, gear, look, helmetFit, riderMass,
      index: 0, mode: "trial", laps: 1, reverse: false, difficulty: "sport",
      weather: "clear", water: { wave_seed: 17 },
    };
    this.duration = 9;
    this.wake = new SeaRace.WakeSystem(4096);
    this.camera = new SeaRace.Camera();
    this.restart();
  }

  restart() {
    const { track, race } = SeaRace.Session.prepare(this.config, true);
    // On the practice course, keep the approach clear. A ramp launch just
    // before the timed jump would depend on the craft's acceleration.
    track.ramps = track.ramps.slice(1);
    this.track = track;
    this.race = race;
    this.camera.reset();
    this.wake.clear();
    this.elapsed = 0;
    this.playing = true;
    this.weather = SeaRace.weather.at(this.config.weather, 0);
    // race.step uses the water clock after the three-second countdown.
    SeaRace.waveRace.update(race, track, 3, 0, this.weather);
    const b = race.racers[0];
    SeaRace.motion.reset(b, 3, this.weather.wave);
    this.rider = new SeaRace.riding.Rider(b, this.weather);
    this.poses = new SeaRace.pacing.Poses(race.racers);
    this.input = {};
  }

  get ended() {
    return this.elapsed >= this.duration;
  }

  get renderTime() {
    return 3 + Math.max(0, this.elapsed - SeaRace.pacing.tick);
  }

  get racers() {
    return this.poses.at(this.elapsed - this.race.time);
  }

  // Steer towards a gently weaving line through the channel. The ordinary
  // race solver supplies all forces, the airborne arc and the landing.
  controls(b, t) {
    const input = this.input;
    const ahead = 3 + .42 * b.speed;
    const target = this.track.path(b.progress + ahead, 0, b.target);
    const lane = 3.6 * Math.sin(1.7 * t);
    const yaw = target.yaw - Math.atan2(lane - b.lane, 7 + .45 * b.speed);
    const error = SeaRace.math.deltaAngle(yaw, b.yaw);
    input.steer = SeaRace.math.clamp(2.4 * error + .2 * b.yawRate, -1, 1);
    // Ease off near 20 m/s so fast craft still make the first bend.
    input.throttle = t < 7.4 ? SeaRace.math.clamp((20.5 - b.speed) * .5) : 0;
    input.boost = t >= 2 && t < 4;
    // A faster hull can already be airborne over a crest. Wait for water
    // contact and prefer an upward stroke within a single jump cooldown.
    input.jump = t + SeaRace.pacing.tick >= 4.5 && t < 5.5 && !b.jump &&
      t >= b.nextJump && (b.heave >= 0 || t >= 5.2);
    input.brake = t >= 7.4 ? .8 : 0;
    return input;
  }

  advance(dt) {
    if (!this.playing || !(dt > 0)) return 0;
    const step = SeaRace.pacing.tick;
    const previous = this.elapsed;
    this.elapsed += Math.min(dt, .1);
    if (this.elapsed >= this.duration - 1e-10) this.elapsed = this.duration;
    const race = this.race, b = race.racers[0];
    while (!race.finished && race.time + step <= this.elapsed + 1e-10) {
      this.poses.capture();
      this.weather = SeaRace.weather.at(this.config.weather, race.time);
      race.step(step, this.controls(b, race.time), this.weather);
      const t = race.time + 3;
      if (b.inertia.reset) this.rider.reset(b, t, this.weather);
      else this.rider.step(b, t, step, this.weather);
      this.wake.update(race.racers, t, step, this.weather);
    }
    if (this.ended) this.playing = false;
    return this.elapsed - previous;
  }
};
