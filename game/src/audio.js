// Synthesized sound effects: no audio files, everything from WebAudio.
let audioCtx = null;
let muted = false;

export const sfx = {
  unlock() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  },
  setMuted(m) { muted = m; },
  shoot() { blip(880, 0.05, 'square', 0.05); },
  boom(big) { noise(big ? 0.35 : 0.18, big ? 0.5 : 0.3); },
  pickup() { blip(660, 0.07, 'sine', 0.08); setTimeout(() => blip(990, 0.08, 'sine', 0.08), 55); },
  hit() { blip(160, 0.25, 'sawtooth', 0.16); },
  wave() { blip(523, 0.1, 'triangle', 0.1); setTimeout(() => blip(784, 0.14, 'triangle', 0.1), 90); },
  gameover() {
    blip(392, 0.22, 'triangle', 0.12);
    setTimeout(() => blip(311, 0.22, 'triangle', 0.12), 180);
    setTimeout(() => blip(233, 0.4, 'triangle', 0.12), 360);
  },
};

function blip(freq, dur, type, vol) {
  if (!audioCtx || muted) return;
  try {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional */ }
}

function noise(dur, vol) {
  if (!audioCtx || muted) return;
  try {
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.value = vol;
    const f = audioCtx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 900;
    src.connect(f); f.connect(g); g.connect(audioCtx.destination);
    src.start();
  } catch { /* sound is optional */ }
}
