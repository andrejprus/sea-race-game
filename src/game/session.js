"use strict";

SeaRace.Session = (() => {
  const DT = SeaRace.pacing.tick;

  // Session-specific water, scores, moving decks and buoy contacts always
  // start fresh. The course itself is immutable across preview and launch.
  let selected=null;
  function course(config) {
    const {index,reverse,difficulty}=config;
    const legacy=config.mode==="demo"||config.layoutVersion===1||config.training||config.testDrive;
    const sprint=!!config.sprint&&(config.mode==="single"||config.mode==="trial");
    if(legacy) {
      selected=null;
      return SeaRace.createTrack(index,reverse,difficulty,{legacy:true});
    }
    const key=[index,!!reverse,difficulty,sprint,config.seed??7301,
      SeaRace.plans.layoutVersion,SeaRace.plans.physicsVersion,SeaRace.plans.generatorVersion].join("/");
    if(key!==selected?.key) {
      const track=SeaRace.createTrack(index,reverse,difficulty,{sprint,seed:config.seed,mode:config.mode});
      selected={key,track};
    }
    // waveRace.setup binds each deck's non-enumerable water provider.
    // Copy the decks themselves so a preview cannot replace a live mooring.
    return {...selected.track,ramps:selected.track.ramps.map(p=>({...p}))};
  }

  // Game time is advanced here only. Pausing, rendering a menu, or changing the
  // graphics preset never advances the race or the competition standings.
  class Session {
    // Both the starting grid and the menu must use the same physical layout.
    // The preview only needs the player's craft, even in a six-rider event.
    static prepare(config, preview = false) {
      const demo = config.mode === "demo";
      const track = course(config);
      // Clear the timed jump's approach on this private copy before the
      // route and water build their own deck and wave-zone lists.
      if (preview === "cameraMotion") track.ramps.shift();
      const water = demo ? SeaRace.waveLab.options(track, config) : config.water;
      let mode = demo ? (water.test === 40 ? "single" : "trial") : config.mode;
      if (preview) mode = "trial";
      const race = SeaRace.createRace(track, { ...config, mode, water });
      return { track, race, water };
    }

    constructor(config, profile, library, wake) {
      this.config = { ...config };
      this.hinges = new SeaRace.wardrobe.Hinges(config.helmetFit);
      this.profile = profile;
      this.library = library;
      this.wake = wake;
      this.wake.clear();
      this.demo = config.mode === "demo";
      const { track, race, water } = Session.prepare(config);
      this.track = track;
      this.race = race;
      if (this.demo) race.contest = null;
      this.waterOptions = water;
      if (!config.physics?.stabilization && !config.physics?.cornering_physics_profile && profile.settings.stabilization)
        SeaRace.balanceControl.profile(this.player, profile.settings.stabilization, config.physics);
      this.player.handling = profile.settings.helmGain == null
        ? { ...SeaRace.steering.settings, ...profile.settings }
        : profile.settings;
      this.player.velocity.record = (profile.data?.speedRecords?.[this.player.vehicle] || 0) / 3.6;
      if (SeaRace.forecast.variable(config) && config.mode !== "trial")
        this.config.weatherSeed = config.weatherSeed ?? water?.wave_seed ?? Math.floor(Math.random() * 2147483647);
      this.climate = this.demo ? SeaRace.waveLab.schedule(config) : SeaRace.forecast.compile(this.config, track.finishDistance ?? track.length);
      if (this.climate?.ids && !this.climate.variable) this.config.forecast = this.climate.ids;
      this.weather = SeaRace.forecast.at(this.climate, 0);
      SeaRace.waveRace.update(this.race, this.track, 0, 0, this.weather);
      for (const b of this.race.racers) SeaRace.motion.reset(b, 0, this.weather.wave);
      if (this.demo && water.test) SeaRace.waveLab.prepare(this.player,water.test);
      this.rider = new SeaRace.riding.Rider(this.player, this.weather);
      this.rivals = this.race.racers.slice(1).map(b => new SeaRace.riding.Rider(b, this.weather));
      this.poses = new SeaRace.pacing.Poses(this.race.racers);
      this.history = new SeaRace.highlights.History(this.race.racers, this.race.knockout);
      this.history.waves = new SeaRace.WaveTape.Tape(this.history,this.race);
      this.history.foamFilm = new SeaRace.FoamField(this.race.racers.length);
      this.wake.foamFilm = this.history.foamFilm;
      if (track.plan && SeaRace.archive) this.journey = new SeaRace.archive.Journey(race);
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
        this.recording.start(this.config,race);
        this.recording.push(0, this.race.racers[0]);
      }
      this.clock = 0;
      this.prestart = 3;
      this.carry = 0;
      this.deferred = 0;
      this.paused = false;
      this.finished = false;
      this.events = [];
      this.stats = {
        jumps: 0,
        trickPoints: 0,
        trickAttempts: 0,
        bestCombo: 0,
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
      this.tickInput = {};
      this.laps = [];
      this.lastLap = 0;
    }
    get paused() {
      return this.held;
    }
    // A press still waiting for a physics tick is stale after a pause.
    set paused(value) {
      this.held = value;
      if (value) this.queued = {};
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

    stepRiders() {
      for (const b of this.race.racers) {
        const rider = b.id ? this.rivals[b.id - 1] : this.rider;
        // A remount resets just this rider, even when the AI recovered
        // without emitting a player-facing event.
        if (b.inertia.reset) rider.reset(b, this.clock, this.weather);
        else rider.step(b, this.clock, DT, this.weather);
      }
    }

    // Only the live browser loop needs to spread recovery over multiple
    // paints. Replays and deterministic simulations advance exactly as asked.
    // Keep at most 200 ms outstanding; sustained slow delivery cannot turn
    // into an ever-growing queue or slow-motion racing.
    frameTime(dt) {
      if (!(dt > 0) || this.paused || this.finished) return 0;
      const elapsed = Math.min(dt, .25);
      const due = this.deferred + elapsed;
      const step = Math.min(due, Math.max(due - .2, Math.min(6 * DT, elapsed + 2 * DT)));
      this.deferred = due - step;
      return step;
    }

    advance(dt, input = {}) {
      this.events.length = 0;
      if (this.paused || this.finished) return;
      // An instrumented straight or lab may replace a prepared session's
      // race. Never mix that run's hull, moorings or checkpoints with the
      // originally selected circuit, even when the vehicle is unchanged.
      if(this.journey&&this.race.route!==this.journey.log) {
        this.journey=this.recording=this.bestTape=null;
      }
      const water=this.race.water;
      water.debug=!!(this.profile.settings.waveDebug || water.config.wave_debug_enabled);
      if (water.debug) this.waveLog ??= new SeaRace.WaveLog(this.player);
      else this.waveLog = null;
      const log=this.waveLog;
      const first=log?.count;
      if(log) log.physicsFrameMs=0;
      if (this.profile.settings.brakingDebug) this.player.brake.log ??= new SeaRace.BrakingLog();
      else this.player.brake.log = null;
      if (this.profile.settings.accelerationDebug) this.accelerationLog ??= new SeaRace.AccelerationLog();
      else this.accelerationLog = null;
      if (this.profile.settings.speedDebug) this.player.velocity.log ??= new SeaRace.SpeedLog();
      else this.player.velocity.log = null;
      const c=this.player.cornerConfig;
      if (this.profile.settings.cornerDebug||c.cornering_telemetry_enabled||c.cornering_debug_enabled||c.steering_debug_enabled)
        this.player.corner.log ??= new SeaRace.CornerLog();
      else this.player.corner.log=null;
      // A bad frame timestamp must not poison the accumulator or discard
      // a short button press. After a stall run at most 30 fixed ticks.
      if (Number.isFinite(dt) && dt > 0) this.carry += Math.min(0.25, dt);
      // A tap during the countdown is stale by the signal, so only presses made
      // once the race runs are kept. Held controls are read on every tick.
      if (!(this.prestart > 0))
        for (const action of ["jump", "recover", "handPush", "footPush"]) if (input[action]) this.queued[action] = true;
      while (this.carry + 1e-10 >= DT && !this.finished) {
        this.carry = Math.max(0, this.carry - DT);
        this.clock += DT;
        const physicsStart=log?performance.now():0;
        if (this.prestart > 0) {
          if (this.carry + 1e-10 < DT) this.poses.capture();
          SeaRace.waveRace.update(this.race, this.track, this.clock, DT, this.weather);
          for (const b of this.race.racers) {
            SeaRace.motion.step(b, this.clock, this.weather.wave, DT);
            SeaRace.immersion.state(b);
          }
          if(log){
            log.physicsFrameMs+=performance.now()-physicsStart;
            log.sample(this.player,this.clock);
          }
          this.stepRiders();
          const label = Math.ceil(this.prestart - 1e-8);
          this.prestart = Math.max(0, 3 - this.clock);
          if (this.prestart < 1e-8) this.prestart = 0;
          const next = Math.ceil(this.prestart - 1e-8);
          if (label !== next) this.events.push({ type: next === 0 ? "go" : "beep", count: next });
          if (!this.prestart) {
            this.history.restart(this.race.racers);
            this.history.waves.capture(0,this.race);
            this.journey?.reset(this.race);
            if(this.track.plan)this.recording?.reset(this.player);
          }
          continue;
        }
        this.weather = SeaRace.forecast.at(this.climate, this.race.time);
        // Interpolation reads just the last pair of poses. Recording and
        // contact history still receive every individual physics tick.
        if (this.carry + 1e-10 < DT) this.poses.capture();
        const tick = this.tickInput;
        tick.throttle = input.throttle;
        tick.steer = input.steer;
        tick.brake = input.brake;
        tick.boost = input.boost;
        tick.trick = input.trick;
        tick.jump = !!this.queued.jump;
        tick.recover = !!this.queued.recover;
        tick.handPush = !!this.queued.handPush;
        tick.footPush = !!this.queued.footPush;
        // Use the very same sum as race.step. Accumulating the countdown
        // separately can put a packet a few ulps ahead of the field clock.
        if (this.waterOptions?.source)
          SeaRace.waveLab.emit(this.race.water,this.waterOptions.source,this.race.time+DT+3,+this.config.waveCourse,this.player);
        this.race.step(DT, tick, this.weather);
        if(log){
          log.physicsFrameMs+=performance.now()-physicsStart;
          log.sample(this.player,this.clock);
        }
        this.accelerationLog?.sample(this.player, this.race.time, DT);
        this.queued.jump = false;
        this.queued.recover = false;
        this.queued.handPush = this.queued.footPush = false;
        this.circuit?.advance(this.race, this.stats, DT, this.events);
        this.stepRiders();
        this.history.push(this.race.racers);
        this.history.waves.capture(this.history.last,this.race);
        this.journey?.push(this.history.last,this.race);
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
        this.stats.topSpeed = b.velocity.peak * 3.6;
        if (b.drift > 0.46 && !b.jump) this.stats.drift += DT;
        for (const ev of this.race.events) {
          if (ev.type === "cutoff") this.roundClips.push(this.history.roundClip(ev.mark));
          if (ev.type === "branch" && ev.edgeId==="B" && this.track.venue?.secret)
            this.profile.discover(this.track.id);
          if (ev.type === "jump") this.stats.jumps++;
          if (ev.type === "trick") {
            this.stats.trickAttempts++;
            this.stats.trickPoints += ev.points;
            if (ev.outcome === "clean") this.stats.bestCombo = Math.max(this.stats.bestCombo, ev.tricks.length);
          }
          if (ev.type === "lap" || (ev.type === "finish" && !this.race.knockout)) {
            this.laps.push(this.race.time - this.lastLap);
            this.lastLap = this.race.time;
          }
          this.events.push(ev);
        }
        if (this.race.finished) this.complete();
      }
      log?.endFrame(first);
    }

    saveSpeed() {
      if (this.archive) return;
      this.profile.sync?.();
      const records = this.profile.data?.speedRecords, id = this.player.vehicle;
      if (!records || this.demo || this.player.velocity.alarms) return;
      // Preserve the measured drift, but do not write an idle hull's
      // sub-threshold motion into the garage on pause or page hide.
      if (this.player.velocity.peak <= this.player.body.inertia_config.idle_speed) return;
      if (this.stats.topSpeed > (records[id] || 0)) {
        const speed = (records[id] = this.stats.topSpeed);
        this.profile.save(() => {
          const newest = this.profile.data.speedRecords;
          if (speed > (newest[id] || 0)) newest[id] = speed;
        }, "speed." + id);
      }
    }

    complete() {
      this.saveSpeed();
      this.finished = true;
      if (this.demo) {
        this.result = this.library.finish(this);
        return;
      }
      this.result = this.profile.finish(this.config, this.race, this.stats);
      if (this.result?.best && this.recording) {
        const { library, config, recording, race: { time } } = this;
        // The profile can be readable while a quota or a newer tab blocks
        // the finish write. Only replace the ghost of a committed record.
        const committed = this.profile.persistent === true && !this.profile.temporary;
        let saved = library.save(config, time, recording, committed);
        if (committed) this.ghostStored = saved;
        else {
          // A delayed write keeps just the recording, not the whole session.
          Object.defineProperty(this, "ghostStored", { configurable: true, get: () => saved });
          this.result.keepGhost = () => { saved = library.save(config, time, recording, true); };
        }
      }
    }
  }
  return Session;
})();
