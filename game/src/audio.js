// MOONFERRY MANIFEST — WebAudio: bouncy river-night groove (pluck melody,
// walking bass, soft kick + hat, pad), found chimes, wrong thuds, loupe
// swoosh, hint sparkle, clear fanfare, accusation verdict, bell time-up.
// Mute sets gain exactly 0. Music runs title -> play -> clear -> verdict.
export class FerryAudio {
  constructor() { this.ctx = null; this.gain = null; this.muted = false; this.notes = 0; this.step = 0; this.timer = null; this.sfx = {}; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = this.muted ? 0 : 0.9;
    this.gain.connect(this.ctx.destination);
    this.startMusic();
  }
  tone(freq, dur = 0.35, type = 'sine', vol = 0.16, when = 0, slideTo = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.gain);
    o.start(t0); o.stop(t0 + dur + 0.05);
    this.notes++;
  }
  noise(dur = 0.06, vol = 0.05, when = 0, freq = 6000) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.gain);
    src.start(t0);
    this.notes++;
  }
  startMusic() {
    // Fun harbour groove at ~176 steps/min: pentatonic pluck melody,
    // walking bass on the beat, soft kick + hat offbeats, warm pad.
    const scale = [262, 294, 330, 392, 440, 523, 587, 659, 784];
    const melody = [4, -1, 5, 4, 2, -1, 4, 7, 5, -1, 4, 5, 7, 8, 7, 5,
                    4, -1, 5, 4, 2, 0, 2, 4, 5, 4, 2, 1, 0, -1, 2, -1];
    const bass = [131, 131, 196, 165, 147, 147, 220, 196, 131, 131, 196, 165, 110, 110, 165, 147];
    const tick = () => {
      if (!this.ctx) return;
      const i = this.step++;
      const m = melody[i % melody.length];
      if (m >= 0) this.tone(scale[m], 0.42, 'triangle', 0.075);
      if (i % 2 === 0) this.tone(bass[(i / 2) % bass.length], 0.5, 'sine', 0.085);
      if (i % 4 === 0) this.tone(72, 0.16, 'sine', 0.11, 0, 46); // soft kick
      if (i % 2 === 1) this.noise(0.045, 0.022, 0, 7000);        // hat
      if (i % 16 === 0) { this.tone(262, 3.6, 'sine', 0.032); this.tone(392, 3.6, 'sine', 0.024, 0.08); }
      if (i % 8 === 6) this.tone(scale[(m >= 0 ? m : 4) % scale.length] * 2, 0.3, 'sine', 0.026);
      this.timer = setTimeout(tick, 340);
    };
    tick();
  }
  mark(name) { this.sfx[name] = (this.sfx[name] || 0) + 1; }
  found(streak = 1) { this.mark('found'); const base = 660 + Math.min(streak, 8) * 45; this.tone(base, 0.3, 'sine', 0.18); this.tone(base * 1.5, 0.42, 'sine', 0.15, 0.07); this.noise(0.09, 0.03, 0.02, 9000); }
  wrong() { this.mark('wrong'); this.tone(150, 0.28, 'square', 0.075, 0, 104); this.tone(104, 0.36, 'square', 0.065, 0.06, 78); }
  hint() { this.mark('hint'); [880, 1109, 1319].forEach((f, i) => this.tone(f, 0.34, 'sine', 0.11, i * 0.08)); }
  denied() { this.mark('denied'); this.tone(220, 0.16, 'square', 0.06); this.tone(185, 0.2, 'square', 0.06, 0.1); }
  loupe(on) { this.mark('loupe'); this.tone(on ? 420 : 900, 0.24, 'sine', 0.09, 0, on ? 980 : 380); }
  clear() { this.mark('clear'); [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.6, 'triangle', 0.15, i * 0.11)); this.noise(0.35, 0.035, 0.1, 8000); }
  accuse(win) { this.mark(win ? 'accuseWin' : 'accuseLose'); const seq = win ? [523, 659, 784, 1047, 784, 1047] : [392, 330, 262, 196]; seq.forEach((f, i) => this.tone(f, 0.55, 'triangle', 0.16, i * 0.13)); if (win) this.noise(0.4, 0.04, 0.2, 8500); }
  bell() { this.mark('timeup'); [659, 659, 523].forEach((f, i) => { this.tone(f, 0.9, 'sine', 0.16, i * 0.34); this.tone(f * 2.76, 0.5, 'sine', 0.045, i * 0.34); }); }
  tickWarn() { this.mark('tick'); this.tone(1175, 0.09, 'sine', 0.07); }
  click() { this.mark('click'); this.tone(540, 0.1, 'triangle', 0.07, 0, 720); }
  toggleMute() {
    this.muted = !this.muted;
    if (this.gain) this.gain.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }
  state() { return { ctx: this.ctx ? this.ctx.state : 'none', gain: this.gain ? this.gain.gain.value : null, muted: this.muted, notes: this.notes, sfx: { ...this.sfx } }; }
}
