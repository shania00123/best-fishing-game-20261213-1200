// Every sound is synthesised with WebAudio: cast whoosh, plop, bite
// plink, reel clicks, splash, and the little ledger chime on a catch.
export class LakeAudio {
  constructor() { this.ctx = null; this.muted = false; }
  wake() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  noise(dur, gain = 0.1, freq = 900) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t);
  }
  cast() { this.noise(0.35, 0.07, 1600); }
  plop() { this.tone(320, 0.18, 'sine', 0.14, -210); this.noise(0.12, 0.05, 700); }
  bite() { this.tone(880, 0.1, 'triangle', 0.14); setTimeout(() => this.tone(1174, 0.14, 'triangle', 0.14), 90); }
  reel() { this.tone(1900, 0.03, 'square', 0.025); }
  splash() { this.noise(0.4, 0.13, 520); }
  snap() { this.tone(1400, 0.16, 'sawtooth', 0.1, -1100); }
  caught(rarity) {
    const base = 523 + rarity * 40;
    [0, 4, 7, 12].forEach((step, i) =>
      setTimeout(() => this.tone(base * Math.pow(2, step / 12), 0.32, 'triangle', 0.13), i * 95));
  }
  coin() { this.tone(1568, 0.09, 'square', 0.06); setTimeout(() => this.tone(2093, 0.16, 'square', 0.06), 70); }
}
