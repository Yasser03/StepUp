// Taking progress to another device without an account. The whole save is packed into a link, after the #,
// which browsers never send to a server. Opening the link offers to add it to what is already there.
import { arabic, count } from '../games/js/lang.js';
import { store, upgrade } from '../games/js/store.js';

const WORK = 'sullam_state', PLAY = 'block_valley_v1', SEEN = 'sullam_seen';
const SUBJECTS = ['addition', 'subtraction', 'multiplication', 'division', 'letters', 'words', 'sentences', 'stories'];
const read = (k, blank) => { try { return JSON.parse(localStorage.getItem(k)) || blank; } catch { return blank; } };

// ----- A link could be made by anyone, so only values of the expected kind are let in -----
const num = (v, max = 1e6) => (Number.isFinite(+v) ? Math.min(max, Math.max(0, Math.round(+v))) : 0);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const list = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && ok.test(x)))].slice(0, 400) : []);
const pairs = (v, ok, f) => Object.fromEntries(Object.entries(obj(v)).filter(([k]) => ok.test(k)).slice(0, 400).map(([k, x]) => [k, f(x)]));
const tally = v => { const total = num(obj(v).total); return { total, correct: num(obj(v).correct, total) }; };
const DATE = /^\d{4}-\d\d-\d\d$/, ID = /^[a-z0-9_]{1,24}$/;

function cleanWork(w) {
  w = obj(w);
  const subjects = {};
  for (const k of SUBJECTS) {
    const s = obj(obj(w.subjects)[k]), levelStats = pairs(s.levelStats, /^([1-9]|10)$/, tally), all = Object.values(levelStats);
    subjects[k] = { level: Math.max(1, num(s.level, 10)), total: all.reduce((n, l) => n + l.total, 0), correct: all.reduce((n, l) => n + l.correct, 0),
      streak: num(s.streak), bestStreak: num(s.bestStreak), levelStats, games: tally(s.games) };
  }
  return { subjects, achievements: list(w.achievements, ID), history: [], days: pairs(w.days, DATE, tally), dailyStreak: num(w.dailyStreak, 9999), lastPracticeDate: DATE.test(w.lastPracticeDate) ? w.lastPracticeDate : null };
}
function cleanPlay(p) {
  p = obj(p);
  const log = v => ({ answers: num(obj(v).answers), right: num(obj(v).right), tricky: pairs(obj(v).tricky, /^[\w +−×÷=?.'-]{1,60}$/, x => num(x, 999)) });
  return { coins: num(p.coins), animals: list(p.animals, ID), owned: list(p.owned, /^[a-z0-9]{1,20}:[a-z]{1,20}$/), hats: Object.fromEntries(Object.entries(obj(p.hats)).filter(([a, h]) => ID.test(a) && typeof h === 'string' && ID.test(h))),
    stars: pairs(p.stars, /^[a-z]{1,10}:[1-5]$/, x => num(x, 3)), limit: [10, 15, 20, 30].includes(p.limit) ? p.limit : 15, champ: p.champ === true,
    day: { date: DATE.test(obj(p.day).date) ? p.day.date : '', ms: num(obj(p.day).ms, 864e5), bonus: num(obj(p.day).bonus, 600) }, log: log(p.log), words: log(p.words) };
}

// ----- Packing -----
const b64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const through = async (bytes, way) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(way)).arrayBuffer());

const mine = () => ({ w: cleanWork(upgrade({ subjects: {}, ...read(WORK, {}) })), p: cleanPlay({ ...store, ...read(PLAY, {}) }), s: list(read(SEEN, []), ID) });
export async function progressLink() {
  const raw = new TextEncoder().encode(JSON.stringify(mine()));
  const code = 'CompressionStream' in window ? 'z' + b64(await through(raw, new CompressionStream('deflate-raw'))) : 'p' + b64(raw);
  return `${location.origin}/#progress=${code}`;
}
// Returns null when the link is damaged
export async function openLink(code) {
  try {
    if (code.length > 200000) return null;
    let bytes = unb64(code.slice(1));
    if (code[0] === 'z') bytes = await through(bytes, new DecompressionStream('deflate-raw')); else if (code[0] !== 'p') return null;
    const d = JSON.parse(new TextDecoder().decode(bytes));
    return d.w && d.p ? { w: cleanWork(d.w), p: cleanPlay(d.p), s: list(d.s, ID) } : null;
  } catch { return null; }
}

// ----- Adding it: wherever the two differ, the one that is further ahead is kept, so nothing is ever lost -----
const ahead = (a, b, k = 'total') => (b && (!a || b[k] > a[k]) ? b : a);
const both = (a, b, f) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, f(a[k], b[k])]));
export function addProgress(d) {
  const m = mine(), w = m.w, p = m.p;
  for (const k of SUBJECTS) {
    const a = w.subjects[k], b = d.w.subjects[k];
    a.levelStats = both(a.levelStats, b.levelStats, (x, y) => ahead(x, y));
    a.total = a.correct = 0; for (const l of Object.values(a.levelStats)) { a.total += l.total; a.correct += l.correct; }
    a.level = Math.max(a.level, b.level); a.bestStreak = Math.max(a.bestStreak, b.bestStreak); a.games = ahead(a.games, b.games);
  }
  w.totalProblems = SUBJECTS.reduce((n, k) => n + w.subjects[k].total + w.subjects[k].games.total, 0);
  w.days = both(w.days, d.w.days, (x, y) => ahead(x, y));
  w.achievements = [...new Set([...w.achievements, ...d.w.achievements])];
  const [x, y] = [w, d.w].map(v => v.lastPracticeDate || '');
  if (y > x || (y === x && d.w.dailyStreak > w.dailyStreak)) Object.assign(w, { lastPracticeDate: d.w.lastPracticeDate, dailyStreak: d.w.dailyStreak });
  localStorage.setItem(WORK, JSON.stringify(w));

  const q = d.p, day = q.day.date > p.day.date ? q.day : q.day.date < p.day.date ? p.day : { date: p.day.date, ms: Math.max(p.day.ms, q.day.ms), bonus: Math.max(p.day.bonus, q.day.bonus) };
  Object.assign(store, { coins: Math.max(p.coins, q.coins), animals: [...new Set([...p.animals, ...q.animals])], owned: [...new Set([...p.owned, ...q.owned])], hats: { ...q.hats, ...p.hats },
    stars: both(p.stars, q.stars, (s = 0, t = 0) => Math.max(s, t)), limit: p.limit === 15 ? q.limit : p.limit, champ: p.champ || q.champ, day, log: ahead(p.log, q.log, 'answers'), words: ahead(p.words, q.words, 'answers') });
  localStorage.setItem(PLAY, JSON.stringify(store));
  localStorage.setItem(SEEN, JSON.stringify([...new Set([...m.s, ...d.s])]));
}

// "45 answers · 12 animals · 9 stars"
export function summary(d) {
  const answers = SUBJECTS.reduce((n, k) => n + d.w.subjects[k].total + d.w.subjects[k].games.total, 0), animals = d.p.animals.length, stars = Object.values(d.p.stars).reduce((a, b) => a + b, 0);
  const n = (v, word) => `${v} ${word}${v === 1 ? '' : 's'}`;
  return (arabic() ? [count(answers, 'إجابة واحدة', 'إجابتان', 'إجابات', 'إجابة'), count(animals, 'حيوان واحد', 'حيوانان', 'حيوانات', 'حيوانًا'), count(stars, 'نجمة واحدة', 'نجمتان', 'نجوم', 'نجمة')]
    : [n(answers, 'answer'), n(animals, 'animal'), n(stars, 'star')]).join(' · ');
}
export const here = () => summary(mine());
