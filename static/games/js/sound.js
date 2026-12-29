import { store } from './store.js';

let ctx;
function note(freq, at = 0, len = 0.14, type = 'triangle', vol = 0.13, slide = 0) {
  if (!store.sound) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + len);
  } catch { /* no audio on this device */ }
}
export const sfx = {
  tap: () => note(620, 0, 0.05, 'sine', 0.08),
  shoot: () => note(300, 0, 0.22, 'sine', 0.16, 900),
  right: () => [523, 659, 784].forEach((f, i) => note(f, i * 0.08, 0.2)),
  wrong: () => { note(240, 0, 0.18); note(190, 0.14, 0.24); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.26)),
  place: () => note(190, 0, 0.09, 'square', 0.07, 120),
  step: () => note(420, 0, 0.06, 'square', 0.04),
  gem: () => { note(990, 0, 0.1, 'sine'); note(1320, 0.07, 0.2, 'sine'); },
};

// Reads instructions aloud for children who are still learning to read
export function speak(text) {
  try {
    speechSynthesis.cancel();
    if (!store.sound) return;
    const u = new SpeechSynthesisUtterance(text.replace(/−/g, 'take away').replace(/\+/g, 'plus').replace(/=/g, 'is').replace(/[●○✕]/g, ''));
    u.lang = 'en-GB'; u.rate = 0.9; speechSynthesis.speak(u);
  } catch { /* no voices on this device */ }
}
