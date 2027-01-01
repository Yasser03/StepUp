// A parent's own recordings of the letter sounds. They are kept in this browser (IndexedDB) and never sent anywhere.
import { localize } from '../games/js/lang.js';
import { speakMix, hush } from '../games/js/sound.js';
import { store } from '../games/js/store.js';
import { STARTS } from './english.js';

// Every sound in teaching order, with a word that has it
export const SOUNDS = [
  ...'satpinmdgockeurhbfljvwyzq'.split('').map(l => ({ id: l, ...STARTS[l][0] })),
  { id: 'x', word: 'box', pic: '📦' }, { id: 'sh', word: 'ship', pic: '🚢' }, { id: 'ch', word: 'chick', pic: '🐤' }, { id: 'th', word: 'thumb', pic: '👍' },
];
const LONG = ['s', 'm', 'n', 'r', 'f', 'l', 'v', 'z', 'sh', 'th'];
const tip = id => id === 'x' ? 'Say the sound at the end of this word.' : LONG.includes(id) ? 'Hold the sound for a moment.' : 'Keep it short, with no "uh" at the end.';
const MAX_MS = 2500;

// ----- Keeping the recordings -----
const open = () => new Promise((yes, no) => {
  const r = indexedDB.open('sullam_sounds', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('sounds');
  r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error);
});
async function db(mode, work) {
  const d = await open();
  try {
    return await new Promise((yes, no) => {
      const t = d.transaction('sounds', mode), r = work(t.objectStore('sounds'));
      t.oncomplete = () => yes(r.result); t.onerror = t.onabort = () => no(t.error);
    });
  } finally { d.close(); }
}
const saved = new Map();          // id -> { bytes, start, length, gain }
const ready = new Map();          // id -> decoded sound
const loaded = (async () => {
  try {
    const keys = await db('readonly', s => s.getAllKeys()), all = await db('readonly', s => s.getAll());
    keys.forEach((k, i) => saved.set(k, all[i]));
  } catch { /* private mode: the device voice is used alone */ }
})();

// ----- Playing -----
let ctx, source, turn = 0, playing = false;
const audio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

export const busy = () => playing;
export function stop() { turn++; playing = false; try { source?.stop(); } catch { /* already over */ } source = null; }

async function play(id) {
  const s = saved.get(id), a = audio(), mine = turn;
  if (!ready.has(id)) ready.set(id, await a.decodeAudioData(s.bytes.slice(0)));
  if (mine !== turn) return;
  await new Promise(done => {
    const n = a.createBufferSource(), g = a.createGain();
    n.buffer = ready.get(id); g.gain.value = s.gain;
    n.connect(g).connect(a.destination);
    n.onended = done; setTimeout(done, s.length * 1000 + 400);       // never wait for a sound that could not start
    source = n; n.start(0, s.start, s.length);
  });
}

// The letter's sound in the parent's voice, if there is one, then anything for the device voice to say
export function say(id, wait, ...parts) {
  stop(); hush();
  if (!store.sound) return;
  if (!saved.has(id)) { speakMix(...parts); return; }
  const mine = turn;
  playing = true;
  setTimeout(async () => {
    if (mine !== turn) return;
    try { await play(id); } catch { /* unreadable: carry on with the word */ }
    if (mine !== turn) return;
    playing = false;
    if (parts.length) speakMix(...parts);
  }, wait);
}

// ----- Recording -----
// Finds the spoken part, leaving out silence and the click of a finger on the screen
export function findSound(data, rate) {
  const size = Math.round(rate / 100), loud = [];
  for (let i = 0; i + size <= data.length; i += size) {
    let sum = 0;
    for (let j = i; j < i + size; j++) sum += data[j] * data[j];
    loud.push(Math.sqrt(sum / size));
  }
  const top = Math.max(0, ...loud);
  if (top < 0.004) return null;
  const limit = Math.max(0.003, top * 0.1), runs = [];
  loud.forEach((v, i) => {
    if (v < limit) return;
    const last = runs.at(-1);
    if (last && i - last.to < 12) { last.to = i; last.sum += v; } else runs.push({ from: i, to: i, sum: v });
  });
  const best = runs.reduce((a, b) => (b.sum > a.sum ? b : a));
  const from = Math.max(0, best.from - 4) * size, to = Math.min(data.length, (best.to + 9) * size);
  let peak = 0;
  for (let i = from; i < to; i++) peak = Math.max(peak, Math.abs(data[i]));
  return { start: from / rate, length: (to - from) / rate, gain: Math.min(8, 0.8 / peak) };
}

const $ = id => document.getElementById(id);
let at = 0, recorder = null, mic = null, allowed = false, sum = null, visit = 0;

function message(text, kind = '') {
  $('rec-note').textContent = text; $('rec-note').className = `rec-note ${kind}`;
  localize($('rec-note'));
}
const closeMic = () => { mic?.getTracks().forEach(t => t.stop()); mic = null; };

function draw() {
  const s = SOUNDS[at], has = saved.has(s.id), on = recorder !== null;
  $('rec-letter').textContent = s.id;
  $('rec-word').textContent = `${s.pic} ${s.word}`;
  $('rec-tip').textContent = tip(s.id);
  $('rec-start').textContent = on ? 'Stop' : has ? 'Record again' : 'Record';
  $('rec-start').classList.toggle('on', on);
  $('rec-play').disabled = $('rec-delete').disabled = !has || on;
  $('rec-prev').disabled = on || at === 0; $('rec-next').disabled = on || at === SOUNDS.length - 1;
  const count = SOUNDS.filter(x => saved.has(x.id)).length;
  $('rec-count').textContent = `${count} of ${SOUNDS.length} recorded`;
  $('rec-grid').replaceChildren(...SOUNDS.map((x, i) => {
    const b = document.createElement('button');
    b.textContent = x.id; b.disabled = on;
    b.className = `${saved.has(x.id) ? 'done' : ''}${i === at ? ' now' : ''}`;
    if (i === at) b.setAttribute('aria-current', 'true');
    b.onclick = () => move(i);
    return b;
  }));
  localize($('record'));
}
function move(i) { stop(); at = i; message(''); draw(); }

async function record() {
  if (recorder) { if (recorder.state === 'recording') recorder.stop(); return; }
  const s = SOUNDS[at], mine = visit;
  stop(); hush(); audio();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return message('This browser cannot record. Try Chrome or Safari.', 'bad');
  recorder = { state: 'opening' };
  message('Get ready...'); draw();
  try {
    // Noise suppression would wipe out soft sounds such as f and s
    mic = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: true } });
    if (mine !== visit) { closeMic(); return; }
    const parts = [], r = new MediaRecorder(mic);
    recorder = r;
    await new Promise((done, fail) => {
      let timer;
      r.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      r.onstart = () => { message('Say it now!', 'go'); timer = setTimeout(() => { if (r.state === 'recording') r.stop(); }, MAX_MS); };
      r.onstop = () => { clearTimeout(timer); done(); }; r.onerror = e => { clearTimeout(timer); fail(e.error); };
      r.start();
    });
    closeMic();
    if (mine !== visit) return;
    const bytes = await new Blob(parts).arrayBuffer(), sound = await audio().decodeAudioData(bytes.slice(0));
    const found = findSound(sound.getChannelData(0), sound.sampleRate);
    if (mine !== visit) return;
    recorder = null;
    if (!found) { message('We could not hear you. Try again, a little closer.', 'bad'); return draw(); }
    const item = { bytes, ...found };
    await db('readwrite', st => st.put(item, s.id));
    saved.set(s.id, item); ready.set(s.id, sound);
    navigator.storage?.persist?.().catch(() => {});
    if (mine !== visit) return;
    message('Saved! Listen to it.', 'good'); draw(); listen();
  } catch (e) {
    closeMic();
    if (mine !== visit) return;
    recorder = null;
    message(e?.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site in your browser settings.'
      : e?.name === 'NotFoundError' ? 'No microphone was found.' : 'That did not work. Please try again.', 'bad');
    draw();
  }
}
const listen = () => { stop(); hush(); play(SOUNDS[at].id).catch(() => message('That did not work. Please try again.', 'bad')); };

// A sum at the door keeps small fingers from recording over the sounds
function showGate() {
  const n = () => 6 + Math.floor(Math.random() * 4);
  sum = [n(), n()];
  $('rec-sum').textContent = `${sum[0]} × ${sum[1]} =`;
  $('rec-answer').value = ''; $('rec-wrong').textContent = '';
}

export async function openRecorder() {
  closeRecorder();
  const mine = visit;
  await loaded;
  if (mine !== visit) return;
  $('rec-gate').hidden = allowed; $('rec-main').hidden = !allowed;
  if (allowed) { message(''); draw(); } else { showGate(); localize($('record')); }
}
export function closeRecorder() {
  visit++; stop();
  if (recorder?.state === 'recording') recorder.stop();
  recorder = null; closeMic();
}

export function wireRecorder() {
  $('rec-gate').onsubmit = e => {
    e.preventDefault();
    if (Number($('rec-answer').value) !== sum[0] * sum[1]) { showGate(); $('rec-wrong').textContent = 'Not quite. Try again.'; localize($('rec-wrong')); return; }
    allowed = true; at = Math.max(0, SOUNDS.findIndex(s => !saved.has(s.id)));
    openRecorder();
  };
  $('rec-start').onclick = record;
  $('rec-play').onclick = listen;
  $('rec-delete').onclick = async () => {
    const id = SOUNDS[at].id;
    stop();
    try { await db('readwrite', s => s.delete(id)); saved.delete(id); ready.delete(id); message('Deleted.'); } catch { message('That did not work. Please try again.', 'bad'); }
    draw();
  };
  $('rec-prev').onclick = () => move(at - 1); $('rec-next').onclick = () => move(at + 1);
  // The phone was locked or another app opened: let go of the microphone
  document.addEventListener('visibilitychange', () => { if (document.hidden && recorder?.state === 'recording') recorder.stop(); });
}
