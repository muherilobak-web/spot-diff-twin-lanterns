// Synthesised WebAudio sounds — no audio files, everything is oscillators.
// The context is created lazily on the first user interaction.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startOffset, duration, type = 'sine', gainPeak = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A bright chime that climbs the scale as the combo grows.
export function playFind(combo) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const base = scale[Math.min(combo - 1, scale.length - 1)] || 523.25;
  tone(base, 0, 0.35, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.12);
}

export function playWrong() {
  tone(164.81, 0, 0.28, 'triangle', 0.16);
  tone(130.81, 0.09, 0.34, 'triangle', 0.14);
}

export function playHint() {
  tone(987.77, 0, 0.22, 'sine', 0.1);
  tone(1318.51, 0.12, 0.3, 'sine', 0.1);
}

export function playClick() {
  tone(659.25, 0, 0.09, 'sine', 0.07);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.13, 0.55, 'sine', 0.16));
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.2, 0.5, 'triangle', 0.14));
}
