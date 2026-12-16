// MOONFERRY MANIFEST — WebAudio: warm river-night music and synchronized SFX.
// The v22 score keeps v21's relaxed river-night palette but stretches it
// into a 32-bar (~87s) loop: eight melodic phrases, moving progressions
// (including a gentle A7 -> Dm7 turnaround) and instrumentation that enters
// and leaves in stages. There is deliberately no kick/hat groove or
// constant pedal pad to clash with chords.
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
    // 88 BPM in eighth-note steps. Thirty-two bars: every harmony gets
    // its own pad, bass and arpeggio, so every note belongs to the chord
    // underneath it, but the progression keeps travelling.
    const STEP = 60 / 88 / 2;
    const CH = {
      C:  { bass: 130.81, fifth: 196.00, tones: [329.63, 392.00, 493.88, 587.33] }, // Cmaj7
      Am: { bass: 110.00, fifth: 164.81, tones: [261.63, 329.63, 392.00, 493.88] }, // Am7
      F:  { bass: 87.31,  fifth: 130.81, tones: [220.00, 261.63, 329.63, 392.00] }, // Fmaj7
      G:  { bass: 98.00,  fifth: 146.83, tones: [246.94, 293.66, 329.63, 392.00] }, // G6
      Em: { bass: 82.41,  fifth: 123.47, tones: [246.94, 293.66, 329.63, 392.00] }, // Em7
      A7: { bass: 110.00, fifth: 164.81, tones: [277.18, 329.63, 392.00, 493.88] }, // A7
      Dm: { bass: 73.42,  fifth: 110.00, tones: [220.00, 261.63, 293.66, 349.23] }, // Dm7
      G7: { bass: 98.00,  fifth: 146.83, tones: [246.94, 293.66, 349.23, 392.00] }, // G7
    };
    const progression = [
      'C', 'Am', 'F', 'G',   'Em', 'A7', 'Dm', 'G',
      'F', 'Em', 'Dm', 'C',  'Am', 'F', 'C', 'G',
      'Dm', 'G', 'Em', 'Am', 'F', 'G', 'C', 'Am',
      'Em', 'A7', 'Dm', 'G7', 'C', 'Am', 'F', 'G',
    ];
    const chords = progression.map(id => CH[id]);
    // Eight mostly stepwise phrases (zero = rest). The first is v21's
    // motif; later phrases answer, climb, thin out and finally settle,
    // so a long crossing does not hear the same four bars on repeat.
    const motif = [
      659.25, 0, 587.33, 0, 523.25, 0, 587.33, 0,  523.25, 0, 493.88, 0, 440.00, 0, 493.88, 0,
      523.25, 0, 587.33, 0, 659.25, 0, 587.33, 0,  493.88, 0, 587.33, 0, 659.25, 0, 0, 0,
      587.33, 0, 659.25, 0, 783.99, 0, 659.25, 0,  554.37, 0, 659.25, 0, 587.33, 0, 493.88, 0,
      587.33, 0, 523.25, 0, 440.00, 0, 523.25, 0,  493.88, 0, 587.33, 0, 493.88, 0, 0, 0,
      659.25, 0, 783.99, 0, 880.00, 0, 783.99, 0,  659.25, 0, 587.33, 0, 659.25, 0, 587.33, 0,
      523.25, 0, 440.00, 0, 523.25, 0, 587.33, 0,  659.25, 0, 587.33, 0, 523.25, 0, 0, 0,
      440.00, 0, 523.25, 0, 587.33, 0, 523.25, 0,  493.88, 0, 587.33, 0, 659.25, 0, 587.33, 0,
      783.99, 0, 659.25, 0, 587.33, 0, 659.25, 0,  523.25, 0, 493.88, 0, 440.00, 0, 493.88, 0,
      587.33, 0, 659.25, 0, 587.33, 0, 523.25, 0,  659.25, 0, 783.99, 0, 659.25, 0, 587.33, 0,
      523.25, 0, 587.33, 0, 659.25, 0, 783.99, 0,  880.00, 0, 783.99, 0, 659.25, 0, 0, 0,
      659.25, 0, 587.33, 0, 493.88, 0, 587.33, 0,  554.37, 0, 659.25, 0, 587.33, 0, 493.88, 0,
      440.00, 0, 523.25, 0, 587.33, 0, 659.25, 0,  587.33, 0, 493.88, 0, 587.33, 0, 0, 0,
      523.25, 0, 659.25, 0, 783.99, 0, 1046.50, 0, 783.99, 0, 659.25, 0, 587.33, 0, 659.25, 0,
      523.25, 0, 440.00, 0, 493.88, 0, 523.25, 0,  587.33, 0, 493.88, 0, 0, 0, 0, 0,
      659.25, 0, 0, 587.33, 0, 0, 523.25, 0,  493.88, 0, 0, 440.00, 0, 0, 493.88, 0,
      523.25, 0, 0, 587.33, 0, 0, 659.25, 0,  587.33, 0, 493.88, 0, 523.25, 0, 0, 0,
    ];
    // Arpeggio shape rotates by section: rising, falling, rocking, sparse.
    const arpPatterns = [
      [0, 1, 2, 3, 2, 1, 2, 3], [3, 2, 1, 0, 1, 2, 1, 0],
      [0, 2, 1, 3, 2, 0, 1, 2], [0, 1, 3, 2, 1, 2, 0, 1],
    ];

    const scheduleStep = (step, at) => {
      const when = Math.max(0, at - this.ctx.currentTime);
      const bar = Math.floor(step / 8) % chords.length;
      const section = Math.floor(bar / 4); // eight 4-bar sections
      const beat = step % 8;
      const chord = chords[bar];
      this.musicBar = bar; this.musicSection = section;

      if (beat === 0) {
        // Warm chord bed, changing with the harmony rather than droning.
        chord.tones.forEach((freq, i) => {
          this.tone(freq / 2, STEP * 8.4, 'sine', 0.018, when + i * 0.025, 0, this.musicGain, 0.35);
        });
        // Section 2+: a soft string veil an octave up, still chord tones.
        if (section >= 1 && section <= 5) {
          chord.tones.forEach((freq, i) => {
            this.tone(freq, STEP * 8.2, 'triangle', 0.0075, when + 0.04 + i * 0.03, 0, this.musicGain, 0.55);
          });
        }
        // Section 4: harp glissando into the bar, chord tones only.
        if (section === 3) {
          [...chord.tones, chord.tones[3] * 2].forEach((freq, i) => {
            this.tone(freq * 2, 0.5, 'sine', 0.016, when + i * 0.055, 0, this.musicGain, 0.01);
          });
        }
      }

      // Round bass: root, a gentle syncopation, then the fifth. Later
      // sections walk a little more; the final section thins back out.
      if (beat === 0) this.tone(chord.bass, 0.82, 'sine', 0.105, when, 0, this.musicGain, 0.025);
      if (beat === 3 && section !== 7) this.tone(chord.bass, 0.48, 'sine', 0.062, when, 0, this.musicGain, 0.025);
      if (beat === 6) this.tone(chord.fifth, 0.62, 'sine', 0.075, when, 0, this.musicGain, 0.025);
      if ((section === 1 || section === 6) && beat === 4) {
        this.tone(chord.tones[0] / 2, 0.44, 'sine', 0.055, when, 0, this.musicGain, 0.025);
      }
      // Section 5: cello-ish long root under the harmony (very quiet
      // sawtooth through the music lowpass, slow attack, no edge).
      if (section === 4 && beat === 0) {
        this.tone(chord.bass * 2, STEP * 7.6, 'sawtooth', 0.012, when, 0, this.musicGain, 0.4);
      }

      // Electric-piano arpeggio; shape rotates by section. Section 3
      // swaps in a shorter marimba-like triangle, section 6 adds a
      // music-box octave sparkle on off-beats, section 8 rests more.
      const arp = chord.tones[arpPatterns[section % arpPatterns.length][beat]];
      const sparse = section === 7 && beat % 2 === 1;
      if (!sparse) {
        if (section === 2) {
          this.tone(arp, 0.3, 'triangle', 0.05, when, 0, this.musicGain, 0.006);
          this.tone(arp * 3, 0.12, 'sine', 0.008, when, 0, this.musicGain, 0.004);
        } else {
          this.tone(arp, 0.58, 'sine', beat % 2 ? 0.045 : 0.058, when, 0, this.musicGain, 0.012);
          this.tone(arp * 2, 0.24, 'triangle', 0.011, when, 0, this.musicGain, 0.008);
        }
        if (section === 5 && beat % 2 === 1) {
          this.tone(arp * 4, 0.34, 'sine', 0.013, when + STEP / 2, 0, this.musicGain, 0.006);
        }
      }

      const lead = motif[step % motif.length];
      if (lead) {
        // Final section: bell-like lead. Elsewhere warm triangle.
        this.tone(lead, section === 7 ? 1.05 : 0.72, section === 7 ? 'sine' : 'triangle', 0.052, when, 0, this.musicGain, 0.025);
        this.tone(lead * 2, 0.34, 'sine', 0.012, when + 0.012, 0, this.musicGain, 0.02);
        // Section 7 build: a quiet harmony a third-ish below, chord-safe
        // because it is the chord tone nearest under the melody.
        if (section === 6) {
          const under = [...chord.tones].reverse().find(f => f < lead) || chord.tones[0];
          this.tone(under, 0.6, 'triangle', 0.026, when + 0.02, 0, this.musicGain, 0.03);
        }
      }

      // Brushed shaker only, tucked far behind the harmony; it rests in
      // the marimba section and returns a touch busier in the build.
      const shakerBeats = section === 6 ? [2, 4, 6] : [2, 6];
      if (section !== 2 && section !== 7 && shakerBeats.includes(beat)) {
        this.noise(0.075, 0.008, when, 8500, this.musicGain);
      }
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
      musicBar: this.musicBar || 0,
      musicSection: this.musicSection || 0,
      musicLoopBars: 32,
      sfx: { ...this.sfx },
    };
  }
}
