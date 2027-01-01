// Saved progress for Block Valley. Everything stays in this browser.
const KEY = 'block_valley_v1';
const WORK_KEY = 'sullam_state';   // the worksheets' save

const defaults = () => ({
  coins: 0,
  animals: ['chicken', 'duck'],      // two friends live in the valley from the start
  hats: {},                         // animal id -> hat id being worn
  owned: [],                        // "animal:hat" pairs already bought
  stars: {},                        // "game:level" -> best stars
  sound: true,
  limit: 15,                        // minutes of play a day
  day: { date: '', ms: 0, bonus: 0 },
  log: { answers: 0, right: 0, tricky: {} },      // sums
  words: { answers: 0, right: 0, tricky: {} },    // English
});

const localDate = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
};

// The duck took the place of an earlier animal: it moves into older valleys and keeps the hats
const OLD = 'pig';
function swap(s) {
  if (!s.animals.includes(OLD)) return s;
  s.animals = [...new Set(s.animals.map(a => (a === OLD ? 'duck' : a)))];
  s.owned = s.owned.map(o => (o.startsWith(`${OLD}:`) ? `duck:${o.split(':')[1]}` : o));
  if (s.hats[OLD]) s.hats.duck = s.hats[OLD];
  delete s.hats[OLD]; delete s.words.tricky[OLD];
  return s;
}

function load() {
  const base = defaults();
  try { return swap({ ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }); } catch { return base; }
}

export const store = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: play on without saving */ }
}

// The worksheets share the sound choice. Read the save again first, so games played in another tab are kept.
export function setSound(on) { Object.assign(store, load(), { sound: on }); save(); }
addEventListener('pageshow', e => { if (e.persisted && load().sound !== store.sound) location.reload(); });

// ----- Daily play time -----
function today() {
  const date = localDate();
  if (store.day.date !== date) store.day = { date, ms: 0, bonus: 0 };
  return store.day;
}
export const msLeft = () => {
  const d = today();
  return Math.max(0, (store.limit + d.bonus) * 60000 - d.ms);
};
export const addPlay = ms => { today().ms += ms; };
export const addBonus = min => { today().bonus += min; save(); };
export const playedMinutes = () => Math.round(today().ms / 60000);

// ----- Rewards -----
export const addCoins = n => { store.coins += n; save(); };
export function addAnimal(id) {
  if (store.animals.includes(id)) return false;
  store.animals.push(id);
  save();
  return true;
}
export function setStars(game, level, n) {
  const k = `${game}:${level}`;
  store.stars[k] = Math.max(store.stars[k] || 0, n);
  save();
}
export const starsFor = (game, level) => store.stars[`${game}:${level}`] || 0;

// ----- The lessons' save, shared with app.js -----
// Lesson answers are in `total` and `correct`, game answers in `games`: the cards show lessons only, the
// dashboard shows both. `days` counts every answer, for the charts. Older saves mixed the two: lessons also
// kept a tally for each level, so whatever is not in there came from a game.
export function upgrade(s) {
  for (const sub of Object.values(s.subjects)) if (!sub.games) {
    const per = Object.values(sub.levelStats || {}), sum = k => per.reduce((n, l) => n + l[k], 0);
    const total = Math.max(0, sub.total - sum('total')), correct = Math.min(total, Math.max(0, sub.correct - sum('correct')));
    sub.games = { total, correct }; sub.total -= total; sub.correct -= correct;
  }
  if (!s.days) { s.days = {}; for (const h of s.history || []) { const d = s.days[h.date] ||= { total: 0, correct: 0 }; d.total += h.total; d.correct += h.correct; } }
  return s;
}
export function countDay(s, right) {
  const d = s.days[new Date().toISOString().slice(0, 10)] ||= { total: 0, correct: 0 };
  d.total++; if (right) d.correct++;
  for (const old of Object.keys(s.days).sort().slice(0, -60)) delete s.days[old];
}

// ----- Maths and English answers in the games also count in the dashboard and the day streak -----
export function recordAnswer(subject, text, right, list = 'log') {
  const log = store[list];
  log.answers++;
  if (right) log.right++;
  else log.tricky[text] = (log.tricky[text] || 0) + 1;
  save();
  try {
    const blank = () => ({ level: 1, total: 0, correct: 0, streak: 0, bestStreak: 0, levelStats: {} });
    const s = JSON.parse(localStorage.getItem(WORK_KEY) || 'null') ||
      { subjects: {}, achievements: [], history: [], totalProblems: 0, dailyStreak: 0, lastPracticeDate: null };
    s.subjects[subject] ||= blank(); upgrade(s);
    const { games } = s.subjects[subject];
    games.total++; if (right) games.correct++;
    s.totalProblems++; countDay(s, right);
    // Same UTC day key that app.js uses, so the two never disagree about a day.
    const day = t => new Date(t).toISOString().slice(0, 10);
    const now = day(Date.now());
    if (s.lastPracticeDate !== now) {
      s.dailyStreak = s.lastPracticeDate === day(Date.now() - 864e5) ? s.dailyStreak + 1 : 1;
      s.lastPracticeDate = now;
    }
    localStorage.setItem(WORK_KEY, JSON.stringify(s));
  } catch { /* the game never depends on this */ }
}
