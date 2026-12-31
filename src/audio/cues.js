"use strict";

// Dry transients, filtered splashes and resonant tails. The random sequence
// belongs to audio alone: it cannot change the weather, opponents or saves.
SeaRace.RaceCues = (() => {
  const { clamp } = SeaRace.math;
  const confirm = new Set(["launch","continue","next","start","single","knockout","career","trial","testDrive"]);
  const back = new Set(["back","home","cancel","close","pause","stay","discard"]);
  const metal = new Set(["cycle","selectModel","part","tier","shell","equip","wear","gearSlot","outfit","wearSet","try","own"]);
  const rings = new Set(["apply","keep","store","collect","claim"]);
  return class RaceCues {
    constructor(studio) {
      this.s = studio;
      this.ctx = studio.ctx;
      this.random = SeaRace.math.random(47288);
      this.reset();
    }
    reset() {
      this.until = Object.create(null);
      this.group = "effect";
      this.armed = true;
      this.nextStorm = 0;
    }
    once(key, gap) {
      const now = this.ctx.currentTime;
      if (now < this.until[key]) return false;
      this.until[key] = now+gap;
      return true;
    }
    variation() { return .95+.10*this.random(); }

    // Every one-shot has an onset and a release, including truncated takes.
    sample(key, volume, rate=1, pan=0, delay=0, length=10, cutoff=16000, bus="fx", offset=0) {
      const s = this.s, ctx = this.ctx;
      const buffer = s.buffers[key];
      if (!buffer || volume<=0) return false;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      const v = s.voice(src,bus,key,this.rank,this.group,pan!==0,"lowpass");
      if (!v) return false;
      const start = ctx.currentTime+delay;
      const end = start+Math.min(length,(buffer.duration-offset)/rate);
      const g = v.gain.gain;
      v.filter.frequency.value = cutoff;
      if (v.pan) v.pan.pan.value = clamp(pan,-1,1);
      const attack = start+.004;
      g.setValueAtTime(0,start);
      g.linearRampToValueAtTime(volume,attack);
      g.setValueAtTime(volume,Math.max(attack,end-Math.min(.22,(end-start)*.55)));
      g.linearRampToValueAtTime(0,end);
      src.start(start,offset);
      src.stop(end+.004);
      return true;
    }
    // A short body resonance or a swept band of air, with a precise onset.
    hit(from,to,duration,level,kind="sine",delay=0,pan=0,bus="fx") {
      if (!(level>0)) return;
      const ctx = this.ctx, air = kind==="air", begin = ctx.currentTime + delay;
      const src = air ? ctx.createBufferSource() : ctx.createOscillator();
      const v = this.s.voice(src,bus,kind,this.rank,this.group,!!pan,air ? "bandpass" : "lowpass");
      if (!v) return;
      if (air) {
        src.buffer = this.s.engine.noise;
        src.loop = true;
        v.filter.Q.value = 1.07;
      } else {
        src.type = kind;
        v.filter.frequency.value = Math.min(12000,Math.max(1700,from*4));
      }
      if (v.pan) v.pan.pan.value = clamp(pan,-1,1);
      const param = air ? v.filter.frequency : src.frequency;
      param.setValueAtTime(from,begin);
      param.exponentialRampToValueAtTime(to,begin+duration*.68);
      const g = v.gain.gain;
      g.setValueAtTime(0,begin);
      g.linearRampToValueAtTime(level,begin+Math.min(.008,duration*.12));
      g.exponentialRampToValueAtTime(level*.27,begin+duration*.28);
      g.exponentialRampToValueAtTime(.00005,begin+duration);
      if (air) src.start(begin,this.random()*1.75);
      else src.start(begin);
      src.stop(begin+duration+.006);
    }
    // Use the same delayed wavefront as the visual weather clock. No
    // delayed timers survive a pause, mute or a cut in the replay.
    storm(w,preview) {
      const power = w.thunder || 0;
      if (power < .05) this.armed = true;
      if (!this.s.active || !this.armed || power < .2 || this.ctx.currentTime < this.nextStorm) return;
      this.armed = false;
      this.group = "weather";
      this.rank = 3;
      const pan = .87*((w.strike ?? .5)*2-1);
      const level = (preview ? .81 : 1.24) * (.55+.45*clamp(power));
      if (this.sample("thunder",level,.91+.11*this.random(),pan,0,5.7,9300,"water")) {
        this.nextStorm = this.ctx.currentTime+3.1;
      }
    }
    select(name) {
      this.group = "ui";
      this.rank = 2;
      if (!this.once("select",.042)) return;
      const bright = this.variation();
      if (metal.has(name)) {
        this.sample("hits",.30,1.86*bright,.3,0,.115,4700);
        this.hit(1940,710,.116,.21,"air",.052,-.22);
        this.hit(380,280,.092,.057,"triangle",.014);
      } else if (rings.has(name)) {
        this.hit(460,490,.31,.095,"triangle");
        this.hit(930,975,.43,.074,"sine",.071);
        this.hit(2590,1310,.21,.091,"air",.07,.3);
      } else if (confirm.has(name)) {
        this.hit(1240,210,.17,.18,"air");
        this.hit(173,104,.19,.093);
        this.hit(670,895,.209,.065,"sine",.046);
      } else if (back.has(name)) {
        this.hit(1060,380,.095,.07,"triangle");
        this.hit(312,176,.1,.041,"sine",.019);
      } else {
        this.hit(2380*bright,710,.078,.164,"air",0,.14);
        this.hit(805*bright,680,.083,.061);
        this.hit(185,158,.073,.047,"sine",.011);
      }
    }
    land(e,gain) {
      const peak = clamp(e.impact ?? 1);
      const energy = e.energy ?? e.contact?.loss;
      const work = energy == null ? peak : Math.sqrt(clamp(energy/16000));
      const area = clamp((e.area ?? e.contact?.area ?? 1)*.5);
      const amount = clamp((.57*peak+.43*work)*gain);
      if (amount < .016 || !this.once("water",.143)) return;
      const pan = clamp(-(e.side || 0),-.76,.76);
      this.rank = amount>.5 ? 2 : 1;
      const sampled = this.sample("splash",amount*.78,(1.48-area*.31-work*.34)*this.variation(),
        pan,0,.17+.72*work+.4*area,3700+7700*amount,"water");
      this.hit(186-86*area,49,.24+.19*work,.19*amount,"sine",0,pan*.43,"water");
      this.hit(3300+1200*Math.abs(pan),270,.19+.52*work+.23*area,
        (sampled ? .23 : .69)*amount,"air",.017,pan,"water");
    }
    play(name,e={},waterGain=1) {
      if (!this.s.active) return true;
      if (!e) e = {};
      const s = this.s, variant = this.variation(), pan = clamp(-(e.side || 0),-.83,.83);
      const body = clamp(e.impact ?? .76);
      this.group = "effect";
      this.rank = 2;
      switch (name) {
        case "select":
          this.select(e.action);
          break;
        case "model":
          this.group = "ui";
          this.sample("idle",.42,1.21*variant,-.22,0,.49,3400,"motor",.38);
          break;
        case "beep":
        case "go": {
          const go = name === "go";
          this.group = "signal";
          this.rank = 4;
          s.duck(.41,go ? .29 : .15);
          const f = go ? 988 : 622;
          this.hit(f*.94,f,go ? .66 : .31,.194,"triangle");
          this.hit(2*f,1.99*f,go ? .35 : .16,.074);
          this.hit(go ? 185 : 132,77,.204,.109,"sine",.01);
          if (go) this.hit(320,2700,.49,.21,"air",.08,-.24);
          break;
        }
        case "waveHit":
        case "waveLand":
        case "land":
          this.land(e,waterGain);
          break;
        case "jump":
        case "waveLeave":
          if (waterGain && this.once("leap",.18)) {
            const burst = name==="jump" ? 1 : .53*body;
            this.hit(780,4350,.49,.31*burst*waterGain,"air",0,.18,"water");
            this.sample("splash",.42*burst*waterGain,1.6*variant,-.51,0,.42,7100,"water",.57);
          }
          break;
        case "fall":
          this.rank = 3;
          this.sample("splash",.93*waterGain,.87*variant,pan,.063,2.3,7900,"water");
          this.hit(235,78,.59,.16*waterGain,"triangle",.07,0,"water");
          this.hit(990,126,.92,.44*waterGain,"air",.12,-.25,"water");
          break;
        case "collision":
          if (!this.once("hull",.12)) break;
          this.rank = 3;
          this.sample("hits",.44+.58*body,variant*(1.12-.33*body),pan);
          this.hit(160,47,.23,.09+.135*body,"triangle");
          this.hit(1480,232,.33,.32*body,"air",.031,pan*.51);
          this.sample("splash",.54*body,1.22,-pan,.093,.48,4600,"water",.07);
          break;
        case "pushStart":
          this.hit(560,3800,e.limb==="foot" ? .23 : .15,.23,"air",.023,pan);
          break;
        case "pushHit":
          this.sample("hits",e.limb==="foot" ? .83 : .66,e.limb==="foot" ? 1.09 : 1.51,pan,0,.28,3500);
          this.hit(174,65,.192,.16,"triangle",.015,.44*pan);
          if (e.ejected) this.sample("splash",.73,.94,pan,.24,1.46,7100,"water");
          break;
        case "pushFar":
        case "pushMiss":
          if (this.once("miss",.33)) this.hit(721,422,.14,.074,"triangle");
          break;
        case "boost":
          this.rank = 3;
          this.sample("boost",.66,.78*variant,0,0,1.87,4700);
          this.sample("wake",.51,1.69,.67,.072,.77,8000,"water",.84);
          this.hit(102,51,.34,.19,"triangle");
          this.hit(440,4520,.71,.27,"air",.036,-.32);
          this.hit(1260,3750,.75,.19,"air",.081,.7);
          break;
        case "lift":
        case "release":
          if (!this.once("lift",.31)) break;
          this.hit(2680,375,.43,.34,"air",0,.27,"motor");
          this.hit(167,72,.19,.09,"triangle",.05,0,"motor");
          break;
        case "charge":
          this.hit(640,1250,.226,.069);
          this.hit(1670,1820,.185,.051,"sine",.047,.33);
          break;
        case "trick":
          if (e.outcome==="incomplete") {
            this.hit(220,108,.247,.09,"triangle");
          } else {
            this.hit(520,783,.172,.074,"triangle");
            this.hit(1067,1314,.31,.069,"sine",.081,.24);
            if (e.outcome==="clean") this.hit(1980,2093,.389,.038,"sine",.135,-.25);
          }
          break;
        case "recover":
          this.hit(1200,212,.32,.13,"air");
          this.hit(183,459,.31,.092,"sine",.058);
          break;
        case "lap":
          this.rank = 4;
          s.duck(.43,.285);
          this.hit(570,620,.34,.16,"triangle");
          this.hit(930,948,.51,.133,"triangle",.11);
          this.hit(1991,1880,.63,.054,"sine",.18,.16);
          break;
        case "warning":
        case "survived":
        case "eliminated":
          this.rank = 4;
          this.group = name==="eliminated" ? "ui" : "signal";
          s.duck(.51,.21);
          this.hit(name==="survived" ? 440 : 1960,214,.278,.141,"air");
          // Preserve the two race-director tones across all output modes.
          return false;
        case "offcourse":
        case "missed":
          if (!this.once("boundary",.57)) break;
          this.rank = 4;
          s.duck(.42,.12);
          this.hit(715,470,.203,.119,"triangle");
          this.hit(562,374,.174,.098,"triangle",.145);
          break;
        case "finish":
          this.group = "ui";
          this.rank = 4;
          this.hit(156,54,.449,.15,"triangle");
          this.hit(660,8700,.783,.32,"air",.035,.42);
          this.hit(1045,1319,.431,.078,"sine",.049,-.27);
          this.hit(1568,1568,.58,.093,"sine",.161,.33);
          this.hit(785,785,.81,.115,"triangle",.175);
          this.sample("splash",.285,.79,-.55,.19,1.33,4700);
          break;
        default: return false;
      }
      return true;
    }
  };
})();
