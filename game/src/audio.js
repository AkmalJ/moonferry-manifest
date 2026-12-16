// MOONFERRY MANIFEST — WebAudio: river-night pad, plucked manifest melody,
// found chimes, wrong thuds, accusation fanfare. Mute sets gain exactly 0.
export class FerryAudio {
  constructor() { this.ctx = null; this.gain = null; this.muted = false; this.notes = 0; this.step = 0; this.timer = null; }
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
  tone(freq, dur = 0.35, type = 'sine', vol = 0.16, when = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.gain);
    o.start(t0); o.stop(t0 + dur + 0.05);
    this.notes++;
  }
  startMusic() {
    // slow pentatonic pluck over a soft two-note pad, title -> play -> clear
    const scale = [262, 294, 330, 392, 440, 523, 587, 659];
    const melody = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 3, 2];
    const tick = () => {
      if (!this.ctx) return;
      const i = this.step++;
      this.tone(scale[melody[i % melody.length]], 0.9, 'triangle', 0.07);
      if (i % 8 === 0) { this.tone(131, 3.4, 'sine', 0.05); this.tone(196, 3.4, 'sine', 0.035, 0.1); }
      if (i % 4 === 2) this.tone(scale[(melody[i % melody.length] + 4) % scale.length] * 2, 0.5, 'sine', 0.03);
      this.timer = setTimeout(tick, 460);
    };
    tick();
  }
  found(streak = 1) { const base = 660 + Math.min(streak, 8) * 40; this.tone(base, 0.32, 'sine', 0.18); this.tone(base * 1.5, 0.42, 'sine', 0.15, 0.07); }
  wrong() { this.tone(150, 0.3, 'square', 0.08); this.tone(112, 0.38, 'square', 0.07, 0.06); }
  hint() { this.tone(880, 0.3, 'sine', 0.12); this.tone(1175, 0.4, 'sine', 0.1, 0.09); }
  accuse(win) { const seq = win ? [523, 659, 784, 1047] : [392, 330, 262, 196]; seq.forEach((f, i) => this.tone(f, 0.55, 'triangle', 0.16, i * 0.13)); }
  click() { this.tone(520, 0.12, 'triangle', 0.08); }
  toggleMute() {
    this.muted = !this.muted;
    if (this.gain) this.gain.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }
  state() { return { ctx: this.ctx ? this.ctx.state : 'none', gain: this.gain ? this.gain.gain.value : null, muted: this.muted, notes: this.notes }; }
}
