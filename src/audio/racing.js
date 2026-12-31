"use strict";

// Dry exhaust, jet load, air and hull wash follow different measurements.
// No audio parameter is fed back into a race or a recorded frame.
SeaRace.MarineMix = (() => {
  const { clamp } = SeaRace.math;
  const smooth = x => (x=clamp(x))*x*(3-2*x);
  const pipes = [1,1.05,.95,.89,1.09,.92,.97,.84,1.12,.87,.81,1.02,1.16,.785];
  const brightness = [1,1.14,.85,1.23,1.47,1.68,1.27,1.08,1.82,1.54,1.18,1.76,1.93,1.43];
  const amount = (b, speed) => clamp(b.rpm ?? (.14 + .51*(b.jetOutput ?? 0)+.34*speed));
  return class MarineMix {
    constructor(studio) {
      this.s = studio;
      this.clear();
    }
    clear() {
      this.last = null;
      this.model = null;
      this.nextAir = 0;
      this.deck = false;
    }
    score(racing,screen) {
      const s = this.s;
      const music = s.cfg.music && s.cfg.musicVolume !== 0;
      if (music) s.album ??= s.load("score");
      const bright = racing || screen === "result";
      const full = screen === "settings" || screen === "result";
      const power = music ? racing ? 1.08 : full ? .95 : .7 : 0;
      s.loop("score","score","music",power,1,bright || full ? 16000 : screen === "reel" ? 3500 : 2250,
        0, racing ? 30 : 0);
    }
    harbor(screen,preview,garage) {
      const s = this.s, bench = screen === "garage";
      const track = preview?.track, id = track?.index ?? preview?.config?.index ?? 0;
      const bay = track ? .9 + .036*(id%7) : .86;
      const beach = bench ? .035 : track ? .23 : screen === "home" ? .175 : .105;
      const direction = id%2 ? 1 : -1;
      s.loop("port","wake","water",beach,bay,bench ? 1200 : 4700,-.78*direction,id*.27);
      s.loop("starboard","wake","water",beach*.87,bay*.946,bench ? 1500 : 5800,.76*direction,3.8+id*.53);
      if (bench) {
        const model = garage?.id || 0;
        if (this.model !== null && model !== this.model) s.cues.play("model");
        this.model = model;
        const pipe = garage?.tuning?.exhaust ?? 0;
        s.loop("display","idle","motor",.205,(pipes[pipe] || 1) * (.93 + .03*(model%6)),1650);
      } else {
        this.model = null;
        s.loop("display","idle","motor",0,1,1600);
      }
    }
    // Predict the signed radial speed in the listener's frame. Only the
    // closest craft on each side owns a channel. Distant fields stay cheap.
    rivals(player, racers, rate) {
      const s = this.s, c = Math.cos(player.yaw), h = Math.sin(player.yaw);
      let left = null, right = null, dl = 30, dr = 30;
      for (const other of racers) {
        if (other.id === player.id || other.finishTime != null || other.fallen) continue;
        const x = other.x-player.x, z = other.z-player.z, d = Math.hypot(x,z);
        if (x*c-z*h > 0) {
          if (d < dl) { dl = d; left = other; }
        } else if (d < dr) { dr = d; right = other; }
      }
      const render = (b,id,d,offset) => {
        if (!b) return s.loop(id,"mid","motor",0,1,500);
        const x = b.x-player.x, z = b.z-player.z, r = Math.max(.75,d);
        const pan = clamp(-(x*c-z*h)/r,-.95,.95);
        const velocity = ((b.vx-player.vx)*x+(b.vz-player.vz)*z)/r;
        const approach = clamp(343/(343+velocity),.86,1.18);
        const v = clamp(b.speed/40), close = 1-smooth(d/30);
        const vol = (.11+.33*amount(b,v)) * close/(1+d*.104);
        const pitch = (.74+.57*amount(b,v)+.025*(b.vehicle%6))*approach;
        s.loop(id,"mid","motor",vol,pitch*rate,500+3500*close,pan,offset);
      };
      render(left,"leftRival",dl,1.72);
      render(right,"rightRival",dr,2.88);
    }
    race(b,racers,config,w,time,playback,reel) {
      const s = this.s, now = s.ctx.currentTime;
      if (!this.deck) {
        this.deck = true;
        s.reset("display");
      }
      const speed = clamp((b.velocity?.water ?? b.speed)/40);
      const air = clamp((b.velocity?.air ?? b.speed)/48);
      const turbo = b.turbo || 0;
      const kit = clamp(b.hull?.turboPower ?? b.turboPower ?? 0);
      const jet = clamp(b.jetOutput ?? b.jet ?? 0);
      const load = clamp(b.engine?.load ?? jet);
      const rpm = amount(b,speed);
      const vent = clamp((b.engine?.ventilation ?? b.jump) || 0);
      const pipe = config.tuning?.exhaust ?? 0;
      const voice = (pipes[pipe] ?? 1) * (.969 + .011*((b.vehicle ?? 0)%7));
      const rate = reel ? clamp(Math.pow(playback || 1,.63),.43,1.5) : 1;
      const rev = clamp((rpm-.115)/.885);
      const height = clamp((b.jump || 0)/.42);
      const rider = b.fallen ? 0 : 1;
      const pressure = rider * (.46 + .25*rev + .23*load + .13*turbo);
      const tone = (brightness[pipe] || 1) * (950 + rev*3300 + 4100*load + 1450*vent);
      const ripple = .0032*Math.sin(13*time) + .0021*Math.sin(22*time);
      const spool = voice*rate * (1+(.044+.034*kit)*turbo+.03*vent+ripple);
      const mid = smooth((rev-.025)/.48), high = smooth((rev-.45)/.43);
      const idle = Math.cos(mid*1.5708);
      const cruise = Math.sin(mid*1.5708)*Math.cos(high*1.5708);
      const top = Math.sin(high*1.5708);
      // Crossfade correlated power bands while each sample sweeps a smaller
      // RPM range. A little intake remains under the high exhaust at speed.
      s.loop("idle","idle","motor",pressure*Math.max(0,idle),spool*(.93+.68*rev),Math.min(4600,tone));
      s.loop("mid","mid","motor",pressure*(Math.max(0,cruise)+.074*top),spool*(.71+.65*rev),Math.min(12000,tone),-.07);
      s.loop("motor","motor","motor",pressure*top,spool*(.52+.62*rev),Math.min(15500,tone),.05);
      // Compressor whine is a narrow band of real upper harmonics. Its
      // speed and level follow the fitted turbo, even in a race recording.
      s.loop("charger","motor","motor",rider*turbo*(.14+.09*kit),
        rate*(1.71+.61*rev+.25*kit),1500+rev*540+kit*380,.23,.47,"bandpass");
      const all = s.buffers.idle && s.buffers.mid && s.buffers.motor;
      const base = all ? .115 + .08*vent : 1;
      if (s.harmonicLevel !== base) {
        s.harmonicLevel = base;
        s.harmonics.gain.setTargetAtTime(base,now,.08);
      }
      this.rivals(b,racers,rate);
      const wet = (1-height) * (b.fallen ? .46 : 1);
      const spray = clamp(.35*jet + .48*speed + .21*(b.drift || 0) + .36*(b.brakeSpray || 0));
      const sea = .07+.028*(w?.wave ?? 1) + wet*(.31*spray+.19*(b.impact || 0));
      const bias = clamp((b.bank || 0)*.62 + (b.steer || 0)*.26,-.48,.48);
      const pitch = (.84 + .48*speed + .25*spray) * rate;
      const cutoff = 2400 + 6100*speed + 3600*spray;
      s.loop("port","wake","water",sea*(1+bias),pitch,cutoff,-.88,2.93);
      s.loop("starboard","wake","water",sea*(1-bias),pitch*1.04,cutoff*.9,.88,6.52);
      // A replay contains no live pump. Rebuild the rush and its accents
      // from recorded speed, boost and contact edges. Seeking is silent.
      const last = this.last;
      const continuous = last && last.id===b.id && time>=last.t && time-last.t<.4;
      if (reel) s.loop("air","wake","water",air*.24,1.63*rate,6300,0,1.43);
      if (continuous) {
        if (last.load-load>.18 && last.rev>.35 && !height && now>=this.nextAir && rider) {
          this.nextAir = now+.36;
          s.cues.play("lift",{impact:last.load-load});
        }
        if (last.turbo>.14 && turbo<=.14 && rider) s.cues.play("release");
        if (reel) {
          if (last.turbo<.15 && turbo>=.15) s.cues.play("boost");
          if (last.impact<.23 && b.impact>=.23) s.cues.play("land",{impact:b.impact});
          if (!last.fallen && b.fallen) s.cues.play("fall");
          if (last.push<.75 && Math.abs(b.handPush || b.footPush || 0)>=.75) s.cues.play("pushStart");
        }
      }
      this.last = { id:b.id, t:time, rev, load, turbo, impact:b.impact, fallen:b.fallen, push:Math.abs(b.handPush || b.footPush || 0) };
    }
  };
})();
