"use strict";

SeaRace.Session = (() => {
  const DT = SeaRace.pacing.tick;

  // Game time is advanced here only. Pausing, rendering a menu, or changing the
  // graphics preset never advances the race or the competition standings.
  class Session {
    constructor(config, profile, library, wake) {
      this.config = { ...config };
      this.hinges = new SeaRace.wardrobe.Hinges(config.helmetFit);
      this.profile = profile;
      this.library = library;
      this.wake = wake;
      this.wake.clear();
      this.track = SeaRace.createTrack(config.index, config.reverse);
      this.demo = config.mode === "demo";
      this.race = SeaRace.createRace(this.track, this.demo ? { ...config, mode: "trial" } : config);
      this.climate = SeaRace.forecast.compile(config);
      if (this.climate?.ids) this.config.forecast = this.climate.ids;
      this.weather = SeaRace.forecast.at(this.climate, 0);
      for (const b of this.race.racers) SeaRace.motion.reset(b, 0, this.weather.wave);
      this.rider = new SeaRace.riding.Rider(this.player, this.weather);
      this.poses = new SeaRace.pacing.Poses(this.race.racers);
      this.history = new SeaRace.highlights.History(this.race.racers, this.race.knockout);
      if (this.race.knockout) this.roundClips = [];
      if (this.demo) this.trace = new SeaRace.DriveTrace(this.track.length, this.player);
      this.previous = this.demo ? library.get(config) : null;
      this.record = this.demo
        ? this.previous?.time
        : this.race.knockout
          ? null
          : profile.record(config);
      if (config.mode === "trial" || this.demo) {
        this.bestTape = this.demo ? this.previous?.tape : library.get(config, this.record);
        this.recording = new SeaRace.replay.Tape(config.vehicle);
        this.recording.push(0, this.race.racers[0]);
      }
      this.clock = 0;
      this.prestart = 3;
      this.carry = 0;
      this.paused = false;
      this.finished = false;
      this.events = [];
      this.stats = {
        jumps: 0,
        topSpeed: 0,
        meters: 0,
        drift: 0,
        gates: 0,
        boostTime: 0,
        air: 0,
        clean: 0,
      };
      if (!this.demo && config.mode !== "trial")
        this.circuit = new SeaRace.challenges.Circuit(this.track, this.race.knockout ? 2 : config.laps);
      this.queued = {};
      this.laps = [];
      this.lastLap = 0;
    }

    get renderTime() {
      return this.finished ? this.clock : Math.max(0, this.clock - DT + this.carry);
    }
    get racers() {
      return this.poses.at(this.finished ? DT : this.carry);
    }
    get player() {
      return this.race.racers[0];
    }
    get ghost() {
      if (!this.profile.settings.ghost || !this.bestTape || this.race.time < 0.6) return null;
      const b = this.bestTape.frame(this.renderTime - 3);
      if (!b || Math.hypot(b.x - this.player.x, b.z - this.player.z) < 1.9) return null;
      return b;
    }

    advance(dt, input) {
      this.events.length = 0;
      if (this.paused || this.finished) return;
      this.carry += Math.min(0.25, Math.max(0, dt));
      for (const action of ["jump", "recover"]) if (input[action]) this.queued[action] = true;
      while (this.carry + 1e-10 >= DT && !this.finished) {
        this.carry -= DT;
        this.clock += DT;
        if (this.prestart > 0) {
          this.poses.capture();
          for (const b of this.race.racers) SeaRace.motion.step(b, this.clock, this.weather.wave, DT);
          this.rider.step(this.player, this.clock, DT, this.weather);
          const label = Math.ceil(this.prestart - 1e-8);
          this.prestart = Math.max(0, 3 - this.clock);
          if (this.prestart < 1e-8) this.prestart = 0;
          const next = Math.ceil(this.prestart - 1e-8);
          if (label !== next) this.events.push({ type: next === 0 ? "go" : "beep", count: next });
          if (!this.prestart) this.history.restart(this.race.racers);
          continue;
        }
        this.weather = SeaRace.forecast.at(this.climate, this.race.time);
        this.poses.capture();
        this.race.step(
          DT,
          { ...input, jump: !!this.queued.jump, recover: !!this.queued.recover },
          this.weather,
        );
        this.queued.jump = false;
        this.queued.recover = false;
        this.circuit?.advance(this.race, this.stats, DT, this.events);
        if (this.race.events.some((e) => e.type === "recover"))
          this.rider.reset(this.player, this.clock, this.weather);
        else this.rider.step(this.player, this.clock, DT, this.weather);
        this.history.push(this.race.racers);
        const b = this.player;
        this.trace?.step(this.race);
        if (this.demo && this.split === undefined) {
          if (this.fromRest === undefined && input.throttle > 0) this.fromRest = this.race.time - DT;
          if (this.fromRest !== undefined && b.speed * 3.6 >= 80)
            this.split = this.race.time - this.fromRest;
        }
        this.wake?.update(this.race.racers, this.clock, DT, this.weather);
        this.recording?.push(this.race.time, b);
        this.stats.meters += b.speed * DT;
        this.stats.topSpeed = Math.max(this.stats.topSpeed, b.speed * 3.6);
        if (b.drift > 0.46 && !b.jump) this.stats.drift += DT;
        for (const ev of this.race.events) {
          if (ev.type === "cutoff") this.roundClips.push(this.history.roundClip(ev.mark));
          if (ev.type === "jump") this.stats.jumps++;
          if (ev.type === "lap" || (ev.type === "finish" && !this.race.knockout)) {
            this.laps.push(this.race.time - this.lastLap);
            this.lastLap = this.race.time;
          }
          this.events.push(ev);
        }
        if (this.race.finished) this.complete();
      }
    }

    complete() {
      this.finished = true;
      if (this.demo) {
        this.result = this.library.finish(this);
        return;
      }
      this.result = this.profile.finish(this.config, this.race, this.stats);
      if (this.result?.best && this.recording) {
        this.ghostStored = this.library.save(this.config, this.race.time, this.recording);
      }
    }
  }
  return Session;
})();
