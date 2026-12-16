// MOONFERRY MANIFEST — WebAudio: warm river-night music and synchronized SFX.
// The v21 score is a relaxed Cmaj7-Am7-Fmaj7-G6 loop: soft electric-piano
// arpeggios, round bass, a sparse singable motif and brushed shaker. There is
// deliberately no kick/hat groove or constant pedal pad to clash with chords.
// Music and SFX have separate buses under one master; mute is exactly zero.
// Music starts on the first user gesture and continues title -> play -> end.
export class FerryAudio {
  constructor() {
    this.ctx = null;
    this.gain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.notes = 0;
    this.step = 0;
    this.nextStepAt = 0;
    this.timer = null;
    this.sfx = {};
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();

    // Gentle mastering keeps stacked finds/fanfares from turning harsh.
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.22;
    comp.connect(this.ctx.destination);

    this.gain = this.ctx.createGain();
    this.gain.gain.value = this.muted ? 0 : 0.9;
    this.gain.connect(comp);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 1.05;
    const musicFilter = this.ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 3400;
    musicFilter.Q.value = 0.35;
    this.musicGain.connect(musicFilter);
    musicFilter.connect(this.gain);

    // A short, quiet echo gives the plucks a moonlit space without blur.
    const delay = this.ctx.createDelay(0.6);
    delay.delayTime.value = 0.285;
    const echoFilter = this.ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1900;
    const echoGain = this.ctx.createGain();
    echoGain.gain.value = 0.13;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.18;
    this.musicGain.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(echoGain);
    echoGain.connect(this.gain);
    echoGain.connect(feedback);
    feedback.connect(delay);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.82;
    this.sfxGain.connect(this.gain);

    this.startMusic();
  }

  tone(freq, dur = 0.35, type = 'sine', vol = 0.16, when = 0, slideTo = 0, bus = null, attack = 0.018) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(bus || this.sfxGain || this.gain);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    this.notes++;
  }

  noise(dur = 0.06, vol = 0.05, when = 0, freq = 6000, bus = null) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(bus || this.sfxGain || this.gain);
    src.start(t0);
    this.notes++;
  }

  startMusic() {
    // 88 BPM in eighth-note steps. Four bars, each harmony gets its own pad,
    // bass and arpeggio, so every note belongs to the chord underneath it.
    const STEP = 60 / 88 / 2;
    const chords = [
      { bass: 130.81, fifth: 196.00, tones: [329.63, 392.00, 493.88, 587.33] }, // Cmaj7
      { bass: 110.00, fifth: 164.81, tones: [261.63, 329.63, 392.00, 493.88] }, // Am7
      { bass: 87.31, fifth: 130.81, tones: [220.00, 261.63, 329.63, 392.00] },  // Fmaj7
      { bass: 98.00, fifth: 146.83, tones: [246.94, 293.66, 329.63, 392.00] },  // G6
    ];
    // One memorable, mostly stepwise motif across the loop. Zero is a rest;
    // the spaces are what make it pleasant under a thinking game.
    const motif = [
      659.25, 0, 587.33, 0, 523.25, 0, 587.33, 0,
      523.25, 0, 493.88, 0, 440.00, 0, 493.88, 0,
      523.25, 0, 587.33, 0, 659.25, 0, 587.33, 0,
      493.88, 0, 587.33, 0, 659.25, 0, 0, 0,
    ];
    const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];

    const scheduleStep = (step, at) => {
      const when = Math.max(0, at - this.ctx.currentTime);
      const bar = Math.floor(step / 8) % chords.length;
      const beat = step % 8;
      const chord = chords[bar];

      if (beat === 0) {
        // Warm chord bed, changing with the harmony rather than droning.
        chord.tones.forEach((freq, i) => {
          this.tone(freq / 2, STEP * 8.4, 'sine', 0.018, when + i * 0.025, 0, this.musicGain, 0.35);
        });
      }

      // Round bass: root, a gentle syncopation, then the fifth.
      if (beat === 0) this.tone(chord.bass, 0.82, 'sine', 0.105, when, 0, this.musicGain, 0.025);
      if (beat === 3) this.tone(chord.bass, 0.48, 'sine', 0.062, when, 0, this.musicGain, 0.025);
      if (beat === 6) this.tone(chord.fifth, 0.62, 'sine', 0.075, when, 0, this.musicGain, 0.025);

      // Electric-piano arpeggio: sine body plus a very quiet triangle edge.
      const arp = chord.tones[arpPattern[beat]];
      this.tone(arp, 0.58, 'sine', beat % 2 ? 0.045 : 0.058, when, 0, this.musicGain, 0.012);
      this.tone(arp * 2, 0.24, 'triangle', 0.011, when, 0, this.musicGain, 0.008);

      const lead = motif[step % motif.length];
      if (lead) {
        this.tone(lead, 0.72, 'triangle', 0.052, when, 0, this.musicGain, 0.025);
        this.tone(lead * 2, 0.34, 'sine', 0.012, when + 0.012, 0, this.musicGain, 0.02);
      }

      // Brushed shaker only, tucked far behind the harmony.
      if (beat === 2 || beat === 6) this.noise(0.075, 0.008, when, 8500, this.musicGain);
    };

    this.nextStepAt = this.ctx.currentTime + 0.06;
    const scheduler = () => {
      if (!this.ctx) return;
      // Lookahead scheduling keeps the loop steady even when the canvas is busy.
      while (this.nextStepAt < this.ctx.currentTime + 0.28) {
        scheduleStep(this.step++, this.nextStepAt);
        this.nextStepAt += STEP;
      }
      this.timer = setTimeout(scheduler, 90);
    };
    scheduler();
  }

  mark(name) { this.sfx[name] = (this.sfx[name] || 0) + 1; }

  // SFX sit in the same C-major world as the score, with soft attacks.
  found(streak = 1) {
    this.mark('found');
    const ladder = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    const base = ladder[Math.min(Math.max(streak - 1, 0), ladder.length - 1)];
    this.tone(base, 0.34, 'sine', 0.13);
    this.tone(base * 1.5, 0.46, 'sine', 0.085, 0.055);
    this.noise(0.07, 0.014, 0.015, 9500);
  }
  wrong() {
    this.mark('wrong');
    this.tone(196.00, 0.26, 'triangle', 0.075, 0, 164.81);
    this.tone(130.81, 0.34, 'sine', 0.07, 0.055, 110.00);
  }
  hint() {
    this.mark('hint');
    [783.99, 987.77, 1174.66].forEach((f, i) => this.tone(f, 0.36, 'sine', 0.085, i * 0.075));
  }
  denied() {
    this.mark('denied');
    this.tone(261.63, 0.16, 'triangle', 0.052);
    this.tone(220.00, 0.22, 'triangle', 0.052, 0.095);
  }
  loupe(on) {
    this.mark('loupe');
    this.tone(on ? 392.00 : 783.99, 0.24, 'sine', 0.065, 0, on ? 783.99 : 392.00);
  }
  clear() {
    this.mark('clear');
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => this.tone(f, 0.68, 'triangle', 0.115, i * 0.105));
    this.tone(1318.51, 0.82, 'sine', 0.075, 0.43);
    this.noise(0.3, 0.018, 0.12, 9000);
  }
  accuse(win) {
    this.mark(win ? 'accuseWin' : 'accuseLose');
    const seq = win ? [523.25, 659.25, 783.99, 1046.50] : [392.00, 329.63, 261.63, 220.00];
    seq.forEach((f, i) => this.tone(f, 0.62, 'triangle', 0.12, i * 0.125));
    if (win) this.noise(0.34, 0.02, 0.2, 9000);
  }
  bell() {
    this.mark('timeup');
    [659.25, 659.25, 523.25].forEach((f, i) => {
      this.tone(f, 0.92, 'sine', 0.125, i * 0.34);
      this.tone(f * 2.76, 0.46, 'sine', 0.028, i * 0.34);
    });
  }
  tickWarn() { this.mark('tick'); this.tone(1046.50, 0.085, 'sine', 0.045); }
  click() { this.mark('click'); this.tone(523.25, 0.11, 'triangle', 0.045, 0, 659.25); }

  toggleMute() {
    this.muted = !this.muted;
    if (this.gain) this.gain.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }
  state() {
    return {
      ctx: this.ctx ? this.ctx.state : 'none',
      gain: this.gain ? this.gain.gain.value : null,
      musicGain: this.musicGain ? this.musicGain.gain.value : null,
      sfxGain: this.sfxGain ? this.sfxGain.gain.value : null,
      muted: this.muted,
      notes: this.notes,
      musicStep: this.step,
      sfx: { ...this.sfx },
    };
  }
}
