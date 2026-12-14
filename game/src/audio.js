// Synthesised sound: no audio files, just WebAudio oscillators and
// filtered noise for splashes. Created lazily on the first user gesture
// (browser autoplay rules), mutable with M, silent in screenshot scenes.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function splash(dur = 0.25, gain = 0.1) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    const amp = ac.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start();
  }

  const cues = {
    cast: () => { tone(500, 0.22, 'sine', 0.05, 1100); splash(0.18, 0.05); },
    nibble: () => tone(880, 0.07, 'triangle', 0.06),
    bite: () => { tone(1320, 0.14, 'square', 0.07); tone(1760, 0.18, 'square', 0.07, null, 0.1); splash(0.3, 0.12); },
    hook: () => { tone(660, 0.12, 'triangle', 0.12, 990); splash(0.35, 0.14); },
    snap: () => { tone(1800, 0.1, 'sawtooth', 0.1, 300); },
    escape: () => { tone(520, 0.3, 'sine', 0.09, 240); splash(0.3, 0.08); },
    land: () => { splash(0.45, 0.16); [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.09)); },
    buy: () => { tone(988, 0.1, 'triangle', 0.1); tone(1319, 0.16, 'triangle', 0.1, null, 0.08); },
    denied: () => tone(220, 0.16, 'square', 0.06, 185),
    quest: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.11, null, i * 0.08)),
  };

  return {
    play(name) { if (cues[name]) cues[name](); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    unlock() { ensure(); },
  };
}
