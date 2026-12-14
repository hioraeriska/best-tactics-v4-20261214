// Procedural WebAudio: sail snaps, seal chimes, eclipse drones. No files.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function playTone(freq, seconds, type = 'sine', gainValue = 0.06) {
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + seconds);
}

export const sfx = {
  select: () => playTone(660, 0.08, 'triangle'),
  move: () => playTone(440, 0.12, 'sine'),
  hit: () => playTone(180, 0.18, 'square', 0.05),
  miss: () => playTone(300, 0.15, 'sawtooth', 0.03),
  seal: () => { playTone(880, 0.25, 'sine'); setTimeout(() => playTone(1320, 0.3, 'sine'), 90); },
  burst: () => { playTone(523, 0.4, 'triangle', 0.08); setTimeout(() => playTone(784, 0.45, 'triangle', 0.08), 110); },
  fall: () => playTone(120, 0.5, 'sawtooth', 0.05),
  turn: () => playTone(392, 0.15, 'triangle'),
};
