// ===== Sullam =====
import { tr, arabic, localize, useLanguage, toggleLanguage, missing } from '../games/js/lang.js';
import './arabic.js';
import { ENGLISH, createEnglish } from './english.js';
import { say, stop as stopSound, busy, openRecorder, closeRecorder, wireRecorder } from './lettersounds.js';
import { firstTime, showHow, closeHow } from './intro.js';
import { progressLink, openLink, addProgress, summary, here } from './progress.js';
import { speak, hush, speaking, noArabicVoice } from '../games/js/sound.js';
import { store, setSound, upgrade, countDay } from '../games/js/store.js';

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ===== Level Definitions =====
const LEVELS = {
  addition: {
    1:  { label: '+1 facts',           desc: 'Adding 1 to small numbers',       range: [1,5,1,1] },
    2:  { label: '+2 facts',           desc: 'Adding 2 to numbers up to 8',     range: [1,8,2,2] },
    3:  { label: '+3 facts',           desc: 'Adding 3 to numbers up to 10',    range: [1,10,3,3] },
    4:  { label: 'Small sums',         desc: 'Both numbers 1\u20135',           range: [1,5,1,5] },
    5:  { label: 'Single digits',      desc: 'Any single-digit addition',       range: [1,9,1,9] },
    6:  { label: 'Adding 10s',         desc: 'Adding multiples of 10',          range: [1,9,1,9] },
    7:  { label: '2-digit + 1-digit',  desc: 'Two-digit plus one-digit',        range: [10,50,1,9] },
    8:  { label: 'No carrying',        desc: 'Two-digit addition, no carrying', range: [10,44,11,44] },
    9:  { label: '2-digit + 2-digit',  desc: 'Any two-digit addition',          range: [10,99,10,99] },
    10: { label: '3-digit + 2-digit',  desc: 'Three-digit plus two-digit',      range: [100,500,10,99] },
  },
  subtraction: {
    1:  { label: '\u22121 facts',          desc: 'Subtracting 1',                   range: [1,9,1,1] },
    2:  { label: '\u22122 facts',          desc: 'Subtracting 2',                   range: [1,9,2,2] },
    3:  { label: '\u22123 facts',          desc: 'Subtracting 3',                   range: [1,9,3,3] },
    4:  { label: 'Small differences',  desc: 'Small number subtraction',        range: [1,5,1,5] },
    5:  { label: 'Single digits',      desc: 'Single-digit subtraction',        range: [1,9,1,9] },
    6:  { label: 'Subtracting 10s',    desc: 'Subtracting multiples of 10',     range: [1,9,1,9] },
    7:  { label: '2-digit \u2212 1-digit', desc: 'No borrowing needed',             range: [10,50,1,9] },
    8:  { label: 'No borrowing',       desc: 'Two-digit, no borrowing',         range: [10,50,10,40] },
    9:  { label: '2-digit \u2212 2-digit', desc: 'Any two-digit subtraction',       range: [10,99,10,99] },
    10: { label: '3-digit \u2212 2-digit', desc: 'Three-digit minus two-digit',     range: [100,500,10,99] },
  },
  multiplication: {
    1:  { label: '\u00d71 facts',  desc: 'Multiplying by 1',            range: [1,10,1,1] },
    2:  { label: '\u00d72 facts',  desc: 'Multiplying by 2',            range: [1,10,2,2] },
    3:  { label: '\u00d73 table',  desc: 'Times-3 table',               range: [1,10,3,3] },
    4:  { label: '\u00d74 table',  desc: 'Times-4 table',               range: [1,10,4,4] },
    5:  { label: '\u00d75 table',  desc: 'Times-5 table',               range: [1,10,5,5] },
    6:  { label: '\u00d76 table',  desc: 'Times-6 table',               range: [1,10,6,6] },
    7:  { label: '\u00d77 table',  desc: 'Times-7 table',               range: [1,10,7,7] },
    8:  { label: '\u00d78 & \u00d79',  desc: 'Times-8 and times-9 tables',  range: [1,10,8,9] },
    9:  { label: 'Mixed',         desc: 'All times tables',             range: [2,10,2,10] },
    10: { label: 'Extended',       desc: 'Up to 12\u00d712',            range: [2,12,2,12] },
  },
  division: {
    1:  { label: '\u00f71 facts',  desc: 'Dividing by 1',      range: [1,10,1,1] },
    2:  { label: '\u00f72 facts',  desc: 'Dividing by 2',      range: [1,10,2,2] },
    3:  { label: '\u00f73 facts',  desc: 'Dividing by 3',      range: [1,10,3,3] },
    4:  { label: '\u00f74 facts',  desc: 'Dividing by 4',      range: [1,10,4,4] },
    5:  { label: '\u00f75 facts',  desc: 'Dividing by 5',      range: [1,10,5,5] },
    6:  { label: '\u00f76 facts',  desc: 'Dividing by 6',      range: [1,10,6,6] },
    7:  { label: '\u00f77 facts',  desc: 'Dividing by 7',      range: [1,10,7,7] },
    8:  { label: '\u00f78 & \u00f79',  desc: 'Dividing by 8 and 9',  range: [1,10,8,9] },
    9:  { label: 'Mixed',         desc: 'Mixed division facts', range: [2,10,2,10] },
    10: { label: 'Extended',       desc: 'Up to \u00f712',      range: [2,12,2,12] },
  },
};

const OPS = {
  addition:       '+',
  subtraction:    '\u2212',
  multiplication: '\u00d7',
  division:       '\u00f7',
};

const SUBJECT_COLORS = {
  addition:       '#00b894',
  subtraction:    '#0984e3',
  multiplication: '#6c5ce7',
  division:       '#e17055',
  letters:        '#c2377f',
  words:          '#0b7f86',
  sentences:      '#a8510a',
  stories:        '#3f51b5',
};

const MATHS = Object.keys(LEVELS);
const ALL_LEVELS = { ...LEVELS, ...ENGLISH };
const SUBJECTS = Object.keys(ALL_LEVELS);
const NAMES = {
  addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division',
  letters: 'Letter Sounds', words: 'First Words', sentences: 'Short Sentences', stories: 'Short Stories',
};
const mathsStates = () => MATHS.map(s => State.subject(s));

// ===== Achievements =====
const ACHIEVEMENT_DEFS = [
  { id: 'first_steps',      name: 'First Steps',      desc: 'Solve your first problem',                 icon: '\uD83C\uDF1F' },
  { id: 'perfect_10',       name: 'Perfect 10',        desc: 'Get 10 in a row correct',                  icon: '\uD83D\uDD25' },
  { id: 'worksheet_warrior', name: 'Worksheet Warrior', desc: 'Complete a worksheet',                     icon: '\uD83D\uDCDD' },
  { id: 'perfect_score',    name: 'Perfect Score',     desc: 'Get 100% on a worksheet',                  icon: '\uD83D\uDCAF' },
  { id: 'level_up',         name: 'Level Up',          desc: 'Master a level (90%+ on 10+ problems)',     icon: '\u2B06\uFE0F' },
  { id: 'all_rounder',      name: 'All-Rounder',       desc: 'Try all 4 maths subjects',                       icon: '\uD83C\uDFAF' },
  { id: 'century',          name: 'Century',           desc: 'Solve 100 problems',                       icon: '\uD83D\uDCAA' },
  { id: 'speed_demon',      name: 'Speed Demon',       desc: 'Finish a 10-problem worksheet in under 60s', icon: '\u26A1' },
  { id: 'dedication',       name: 'Dedicated',         desc: 'Practice 3 days in a row',                 icon: '\uD83D\uDCC5' },
  { id: 'math_master',      name: 'Math Master',       desc: 'Reach level 5 in any maths subject',             icon: '\uD83C\uDFC6' },
  { id: 'half_thousand',    name: '500 Club',          desc: 'Solve 500 problems',                       icon: '\uD83C\uDF96\uFE0F' },
  { id: 'grand_master',     name: 'Grand Master',      desc: 'Reach level 10 in any subject',            icon: '\uD83D\uDC51' },
];

// ===== State =====
const DEFAULT_SUBJECT_STATE = () => ({
  level: 1, total: 0, correct: 0, streak: 0, bestStreak: 0, levelStats: {},
});

const DEFAULT_STATE = () => ({
  subjects: {
    addition:       DEFAULT_SUBJECT_STATE(),
    subtraction:    DEFAULT_SUBJECT_STATE(),
    multiplication: DEFAULT_SUBJECT_STATE(),
    division:       DEFAULT_SUBJECT_STATE(),
  },
  achievements: [],
  history: [],
  totalProblems: 0,
  dailyStreak: 0,
  lastPracticeDate: null,
});

const State = {
  _data: null,
  load() {
    try {
      const raw = localStorage.getItem('sullam_state');
      this._data = raw ? JSON.parse(raw) : DEFAULT_STATE();
    } catch {
      this._data = DEFAULT_STATE();
    }
    // ensure all subjects exist
    this._data.subjects ||= {};
    for (const s of SUBJECTS) {
      if (!this._data.subjects[s]) this._data.subjects[s] = DEFAULT_SUBJECT_STATE();
    }
    if (!this._data.achievements) this._data.achievements = [];
    if (!this._data.history) this._data.history = [];
    upgrade(this._data);
  },
  save() {
    try { localStorage.setItem('sullam_state', JSON.stringify(this._data)); } catch {}
  },
  get data() { return this._data; },
  subject(name) { return this._data.subjects[name]; },
  reset() {
    this._data = DEFAULT_STATE();
    this.save(); this.load();
  },
};

// ===== Sound Effects =====
const Sound = {
  _ctx: null,
  _getCtx() {
    if (!this._ctx) {
      try { this._ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (this._ctx.state === 'suspended') this._ctx.resume();
    return this._ctx;
  },
  _beep(freq, duration, type = 'sine', gain = 0.15) {
    if (!store.sound) return;
    const ctx = this._getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  },
  playCorrect() {
    this._beep(523, 0.12);
    setTimeout(() => this._beep(659, 0.18), 100);
  },
  playIncorrect() {
    this._beep(220, 0.25, 'triangle', 0.1);
  },
  playAchievement() {
    this._beep(523, 0.15);
    setTimeout(() => this._beep(659, 0.15), 120);
    setTimeout(() => this._beep(784, 0.3), 240);
  },
  playClick() {
    this._beep(800, 0.04, 'sine', 0.05);
  },
};

// ===== Reading aloud =====
const Voice = {
  // The sum on the screen, if one is showing
  current() {
    const page = location.hash.slice(1).split('/')[0];
    if (page === 'practice') return _practice.problem;
    if (page === 'worksheet') return _ws.problems[_ws.index];
    return null;
  },
  ask() {
    if (location.hash.startsWith('#english/')) { English.ask(); return; }
    const p = this.current();
    if (p) speak(`What is ${p.display}?`);
  },
  // Go on after ms, but let a spoken answer finish first
  then(ms, next) {
    const latest = Date.now() + ms + 5000;
    const go = () => ((speaking() || busy()) && Date.now() < latest ? setTimeout(go, 150) : next());
    setTimeout(go, ms);
  },
  showButtons() {
    document.querySelectorAll('.sound-toggle').forEach(b => {
      b.textContent = store.sound ? 'Sound on' : 'Sound off';
      b.setAttribute('aria-pressed', store.sound);
      localize(b);
    });
    document.querySelectorAll('.say-again').forEach(b => { b.disabled = !store.sound; });
  },
};

// ===== Confetti =====
const Confetti = {
  launch() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    const colors = ['#ff6b6b','#feca57','#48dbfb','#ff9ff3','#54a0ff','#5f27cd','#01a3a4','#f368e0'];
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + '%';
      el.style.backgroundColor = colors[randInt(0, colors.length - 1)];
      el.style.animationDelay = Math.random() * 0.5 + 's';
      el.style.animationDuration = (2 + Math.random() * 2) + 's';
      container.appendChild(el);
    }
    setTimeout(() => { container.innerHTML = ''; }, 4000);
  },
};

// ===== Toast =====
const Toast = {
  show(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    localize(el);
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('toast-visible'));
    setTimeout(() => {
      el.classList.remove('toast-visible');
      setTimeout(() => el.remove(), 400);
    }, 3000);
  },
};

// ===== Problem Generation =====
const Problems = {
  // `recent` holds the last sums asked, so the same one never comes straight back
  next(subject, level, recent) {
    let p = this.make(subject, level);
    for (let i = 0; i < 40 && recent.includes(p.display); i++) p = this.make(subject, level);
    recent.push(p.display); if (recent.length > 2) recent.shift();
    return p;
  },
  make(subject, level) {
    const def = LEVELS[subject][level];
    if (!def) return null;
    const [minA, maxA, minB, maxB] = def.range;
    const op = OPS[subject];

    if (subject === 'addition') {
      let a, b;
      if (level === 6) {
        a = randInt(minA, maxA) * 10;
        b = randInt(minB, maxB) * 10;
      } else {
        a = randInt(minA, maxA);
        b = randInt(minB, maxB);
      }
      return { a, b, answer: a + b, display: `${a} ${op} ${b}` };
    }

    if (subject === 'subtraction') {
      let answer, sub;
      if (level === 6) {
        answer = randInt(minA, maxA) * 10;
        sub = randInt(minB, maxB) * 10;
        if (sub > answer) [answer, sub] = [sub, answer];
        // ensure they're not equal for interest
        if (answer === sub) answer += 10;
      } else {
        answer = randInt(minA, maxA);
        sub = randInt(minB, maxB);
      }
      const shown = answer + sub;
      return { a: shown, b: sub, answer, display: `${shown} ${op} ${sub}` };
    }

    if (subject === 'multiplication') {
      const a = randInt(minA, maxA);
      const b = randInt(minB, maxB);
      return { a, b, answer: a * b, display: `${a} ${op} ${b}` };
    }

    if (subject === 'division') {
      const answer = randInt(minA, maxA);
      const divisor = randInt(minB, maxB);
      const shown = answer * divisor;
      return { a: shown, b: divisor, answer, display: `${shown} ${op} ${divisor}` };
    }

    return null;
  },

  generateWorksheet(subject, level, count) {
    const recent = [];
    return Array.from({ length: count }, () => this.next(subject, level, recent));
  },
};

// ===== Daily Streak =====
const Streak = {
  update() {
    const today = new Date().toISOString().slice(0, 10);
    const last = State.data.lastPracticeDate;
    if (last === today) return;
    if (last) {
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      const yesterday = d.toISOString().slice(0, 10);
      if (yesterday === today) {
        State.data.dailyStreak++;
      } else {
        State.data.dailyStreak = 1;
      }
    } else {
      State.data.dailyStreak = 1;
    }
    State.data.lastPracticeDate = today;
    State.save();
    updateStreakDisplay();
  },
};

function updateStreakDisplay() {
  const el = document.getElementById('daily-streak');
  if (el) el.textContent = State.data.dailyStreak;
}

// ===== Achievements Engine =====
const Achievements = {
  check(extra = {}) {
    const earned = State.data.achievements;
    const newOnes = [];

    const test = (id, cond) => {
      if (!earned.includes(id) && cond()) {
        earned.push(id);
        newOnes.push(id);
      }
    };

    test('first_steps', () => State.data.totalProblems >= 1);
    test('century',     () => State.data.totalProblems >= 100);
    test('half_thousand', () => State.data.totalProblems >= 500);

    test('perfect_10', () => {
      return Object.values(State.data.subjects).some(s => s.bestStreak >= 10);
    });

    test('all_rounder', () => {
      return mathsStates().every(s => s.total > 0);
    });

    test('dedication', () => State.data.dailyStreak >= 3);

    test('level_up', () => {
      return Object.values(State.data.subjects).some(s => {
        return Object.values(s.levelStats).some(ls => ls.total >= 10 && ls.correct / ls.total >= 0.9);
      });
    });

    test('math_master', () => {
      return mathsStates().some(s => s.level >= 5);
    });

    test('grand_master', () => {
      return Object.values(State.data.subjects).some(s => s.level >= 10);
    });

    if (extra.worksheetDone) {
      test('worksheet_warrior', () => true);
    }
    if (extra.worksheetPerfect) {
      test('perfect_score', () => true);
    }
    if (extra.worksheetSpeed) {
      test('speed_demon', () => true);
    }

    State.save();

    for (const id of newOnes) {
      const def = ACHIEVEMENT_DEFS.find(a => a.id === id);
      if (def) {
        Sound.playAchievement();
        Toast.show(`${def.icon} Achievement: ${def.name}!`, 'achievement');
        Confetti.launch();
      }
    }
  },
};

// ===== Mastery =====
function isLevelMastered(subject, level) {
  const ls = State.subject(subject).levelStats[level];
  if (!ls) return false;
  const size = ENGLISH[subject]?.[level]?.size;      // stories have shorter rounds: one slip is fine
  return size ? ls.total >= size && ls.correct / ls.total >= 0.8 : ls.total >= 10 && (ls.correct / ls.total) >= 0.9;
}

function checkAutoAdvance(subject) {
  const s = State.subject(subject);
  if (isLevelMastered(subject, s.level) && s.level < 10) {
    s.level = s.level + 1;
    State.save();
    Toast.show(`Level up! Now on Level ${s.level}`, 'success');
  }
}

// ===== Router =====
const Router = {
  navigate(hash) {
    window.location.hash = hash;
  },
  handleRoute() {
    hush();
    closeHow();
    English.stop();
    closeRecorder();
    const hash = window.location.hash || '#home';
    document.getElementById('foot').hidden = !/^#(home|dashboard|achievements|parents)?$/.test(hash);
    if (hash.startsWith('#progress=')) { bringProgress(hash.slice(10)); return; }
    const parts = hash.slice(1).split('/');
    const page = parts[0] || 'home';
    if (page === 'games') { location.replace('/games'); return; }
    if (!document.getElementById(page)?.classList.contains('section')) { location.replace('#home'); return; }   // a mistyped address

    this.showSection(page);

    if (page === 'home')         initHome();
    if (page === 'levels')       initLevels(parts[1]);
    if (page === 'practice')     howTo(parts[1], () => initPractice(parts[1], parseInt(parts[2])));
    if (page === 'worksheet')    { if (!_ws.problems.length) { this.navigate('#home'); return; } howTo(parts[1], () => { _ws.startTime = Date.now(); initWorksheet(parts[1], parseInt(parts[2])); }); }
    if (page === 'english')      howTo(parts[1], () => initEnglish(parts[1], parseInt(parts[2])));
    if (page === 'bring')        { location.replace('#home'); return; }
    if (page === 'record')       openRecorder();
    if (page === 'results')      initResults();
    if (page === 'dashboard')    initDashboard();
    if (page === 'achievements') initAchievements();

    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
      const linkPage = link.dataset.page || link.getAttribute('href')?.slice(1) || '';
      link.classList.toggle('active', linkPage === page);
    });

    updateStreakDisplay();
    localize(document.body);
    window.scrollTo({ top: 0, behavior: 'instant' });   // every page opens at its top, clear of the fixed bar
  },
  showSection(id) {
    document.querySelectorAll('.section').forEach(s => {
      s.classList.remove('active');
      s.classList.add('hidden');
    });
    const overlay = document.getElementById('worksheet-setup');
    if (overlay) { overlay.classList.remove('active'); overlay.classList.add('hidden'); }
    const target = document.getElementById(id);
    if (target) {
      target.classList.remove('hidden');
      target.classList.add('active');
    }
  },
};

// ===== First-time help: one for sums, one for English, one for stories =====
const howKey = subject => (LEVELS[subject] ? 'maths' : subject === 'stories' ? 'stories' : 'english');
function howTo(subject, go) {
  if (!ALL_LEVELS[subject]) { Router.navigate('#home'); return; }
  const key = howKey(subject);
  firstTime(key, SUBJECTS.some(s => howKey(s) === key && State.subject(s).total > 0), go);
}

// ===== Progress from another device =====
async function bringProgress(code) {
  Router.showSection('bring');
  const d = await openLink(code), $ = id => document.getElementById(id);
  $('bring-ok').hidden = !d; $('bring-bad').hidden = Boolean(d);
  const show = () => { $('bring-new').textContent = summary(d); $('bring-now').textContent = here(); };
  if (d) {
    show(); $('lang').addEventListener('click', show);
    // Start the page again, so that every part of it reads the new save
    const home = () => { history.replaceState(null, '', '/#home'); location.reload(); };
    $('bring-yes').onclick = () => { addProgress(d); home(); };
    $('bring-no').onclick = home;
  }
  localize(document.body);
}
function wireMoving() {
  const $ = id => document.getElementById(id), note = t => { $('move-note').textContent = t; localize($('move-note')); };
  const copy = async () => {
    const link = await progressLink();
    try { await navigator.clipboard.writeText(link); note('Copied! Paste it into a message to yourself.'); }
    catch { $('move-text').hidden = false; $('move-text').value = link; $('move-text').select(); note('Copy this link and send it to yourself.'); }
  };
  $('move-copy').onclick = copy;
  $('move-send').hidden = !navigator.share;
  $('move-send').onclick = async () => {
    const url = await progressLink();
    try { await navigator.share({ title: 'Sullam', url }); } catch (e) { if (e.name !== 'AbortError') copy(); }
  };
}

// ===== Home =====
function initHome() {
  document.querySelectorAll('.subject-card').forEach(card => {
    const subj = card.dataset.subject;
    const s = State.subject(subj);
    if (!s) return;
    const levelEl = card.querySelector('.card-level');
    const accEl = card.querySelector('.card-accuracy');
    const fillEl = card.querySelector('.card-progress-fill');
    if (levelEl) levelEl.textContent = `Level ${s.level}`;
    const acc = s.total > 0 ? Math.round(s.correct / s.total * 100) : 0;
    if (accEl) accEl.textContent = s.total > 0 ? `${acc}% accuracy` : 'Not started';
    if (fillEl) fillEl.style.width = s.total > 0 ? `${s.level * 10}%` : '0';
  });
}

// ===== Levels =====
let _levelsSubject = null;

function initLevels(subject) {
  if (!subject || !ALL_LEVELS[subject]) { Router.navigate('#home'); return; }
  _levelsSubject = subject;
  const titleEl = document.getElementById('level-subject-title');
  const descEl = document.getElementById('level-subject-desc');
  if (titleEl) titleEl.textContent = NAMES[subject];
  if (descEl) descEl.textContent = `Choose a level to practice`;

  document.querySelector('.mode-toggle').hidden = Boolean(ENGLISH[subject]);
  document.getElementById('how-btn').onclick = () => showHow(howKey(subject));
  document.getElementById('record-link').hidden = subject !== 'letters';

  const grid = document.getElementById('level-grid');
  if (!grid) return;
  grid.innerHTML = '';

  for (let i = 1; i <= 10; i++) {
    const def = ALL_LEVELS[subject][i];
    const mastered = isLevelMastered(subject, i);
    const current = State.subject(subject).level === i;
    const btn = document.createElement('button');
    btn.className = 'level-btn' + (mastered ? ' mastered' : '') + (current ? ' current' : '');
    btn.style.setProperty('--subject-color', SUBJECT_COLORS[subject]);
    btn.innerHTML = `
      <span class="level-num">${i}</span>
      <span class="level-label"${def.raw ? ' data-raw dir="ltr" lang="en"' : ''}>${def.label}</span>
      ${mastered ? '<span class="level-check">\u2713</span>' : ''}
    `;
    btn.addEventListener('click', () => {
      if (ENGLISH[subject]) { Router.navigate(`#english/${subject}/${i}`); return; }
      const mode = document.querySelector('.mode-btn.active');
      const modeVal = mode ? mode.dataset.mode : 'practice';
      if (modeVal === 'worksheet') {
        showWorksheetSetup(subject, i);
      } else {
        Router.navigate(`#practice/${subject}/${i}`);
      }
    });
    grid.appendChild(btn);
  }
}

// ===== Practice Mode =====
let _practice = { subject: null, level: null, problem: null, answer: '', sessionCorrect: 0, sessionTotal: 0, sessionStreak: 0, waiting: false };

function initPractice(subject, level) {
  if (!subject || !LEVELS[subject] || !LEVELS[subject][level]) { Router.navigate('#home'); return; }
  _practice = { subject, level, problem: null, answer: '', sessionCorrect: 0, sessionTotal: 0, sessionStreak: 0, waiting: false, recent: [] };

  const subEl = document.getElementById('practice-subject');
  const lvlEl = document.getElementById('practice-level');
  if (subEl) { subEl.textContent = NAMES[subject]; subEl.style.color = SUBJECT_COLORS[subject]; }
  if (lvlEl) lvlEl.textContent = `Level ${level}: ${LEVELS[subject][level].label}`;

  updatePracticeStats();
  nextPracticeProblem();
}

function nextPracticeProblem() {
  _practice.answer = '';
  _practice.waiting = false;
  _practice.problem = Problems.next(_practice.subject, _practice.level, _practice.recent);
  renderPracticeProblem();
  clearFeedback('feedback');
  updateAnswerDisplay('answer-display', '');
  Voice.ask();
}

function renderPracticeProblem() {
  const el = document.getElementById('problem-display');
  if (!el || !_practice.problem) return;
  const p = _practice.problem;
  el.innerHTML = `<span class="prob-a">${p.a}</span><span class="prob-op">${OPS[_practice.subject]}</span><span class="prob-b">${p.b}</span><span class="prob-eq">=</span>`;
}

function updatePracticeStats() {
  const s = document.getElementById('practice-streak');
  const a = document.getElementById('practice-accuracy');
  const t = document.getElementById('practice-total');
  if (s) s.textContent = _practice.sessionStreak;
  if (a) a.textContent = _practice.sessionTotal > 0 ? Math.round(_practice.sessionCorrect / _practice.sessionTotal * 100) + '%' : '-';
  if (t) t.textContent = _practice.sessionTotal;
}

function submitPracticeAnswer() {
  if (_practice.waiting || _practice.answer === '') return;
  _practice.waiting = true;
  hush();
  const userAns = parseInt(_practice.answer);
  const correct = userAns === _practice.problem.answer;

  _practice.sessionTotal++;
  const ss = State.subject(_practice.subject);
  ss.total++;
  State.data.totalProblems++; countDay(State.data, correct);

  if (!ss.levelStats[_practice.level]) ss.levelStats[_practice.level] = { total: 0, correct: 0 };
  ss.levelStats[_practice.level].total++;

  if (correct) {
    _practice.sessionCorrect++;
    _practice.sessionStreak++;
    ss.correct++;
    ss.streak++;
    ss.bestStreak = Math.max(ss.bestStreak, ss.streak);
    ss.levelStats[_practice.level].correct++;
    Sound.playCorrect();
    showFeedback('feedback', true, `Correct! ${_practice.problem.display} = ${_practice.problem.answer}`);
  } else {
    _practice.sessionStreak = 0;
    ss.streak = 0;
    Sound.playIncorrect();
    showFeedback('feedback', false, `${_practice.problem.display} = ${_practice.problem.answer}`);
    speak(`${_practice.problem.display} = ${_practice.problem.answer}`);
  }

  Streak.update();
  State.save();
  updatePracticeStats();
  Achievements.check();
  checkAutoAdvance(_practice.subject);

  const session = _practice;
  Voice.then(correct ? 1000 : 2200, () => { if (_practice === session) nextPracticeProblem(); });
}

// ===== Worksheet Mode =====
let _ws = { subject: null, level: null, problems: [], answers: [], index: 0, startTime: 0, size: 10 };
let _wsSetupResolve = null;

function showWorksheetSetup(subject, level) {
  _ws.subject = subject;
  _ws.level = level;
  const overlay = document.getElementById('worksheet-setup');
  if (!overlay) return;
  const subEl = document.getElementById('ws-setup-subject');
  const lvlEl = document.getElementById('ws-setup-level');
  if (subEl) subEl.textContent = NAMES[subject];
  if (lvlEl) lvlEl.textContent = `Level ${level}`;
  localize(overlay);
  overlay.classList.remove('hidden');
  overlay.classList.add('active');

  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.size) === 10);
  });
  _ws.size = 10;
}

function startWorksheet() {
  const overlay = document.getElementById('worksheet-setup');
  if (overlay) { overlay.classList.remove('active'); overlay.classList.add('hidden'); }

  _ws.problems = Problems.generateWorksheet(_ws.subject, _ws.level, _ws.size);
  _ws.answers = [];
  _ws.index = 0;
  _ws.startTime = Date.now();

  Router.navigate(`#worksheet/${_ws.subject}/${_ws.level}`);
}

function initWorksheet(subject, level) {
  if (!_ws.problems.length) { Router.navigate('#home'); return; }
  const subEl = document.getElementById('ws-subject');
  const lvlEl = document.getElementById('ws-level');
  if (subEl) subEl.textContent = NAMES[subject || _ws.subject];
  if (lvlEl) lvlEl.textContent = `Level ${level || _ws.level}`;
  _ws.answer = '';
  renderWorksheetProblem();
}

let _wsAnswer = '';

function renderWorksheetProblem() {
  _wsAnswer = '';
  const idx = _ws.index;
  const total = _ws.problems.length;
  if (idx >= total) {
    finishWorksheet();
    return;
  }

  const fillEl = document.getElementById('ws-progress-fill');
  const textEl = document.getElementById('ws-progress-text');
  if (fillEl) fillEl.style.width = `${(idx / total) * 100}%`;
  if (textEl) textEl.textContent = `${idx + 1} / ${total}`;

  const p = _ws.problems[idx];
  const el = document.getElementById('ws-problem-display');
  if (el) {
    el.innerHTML = `<span class="prob-a">${p.a}</span><span class="prob-op">${OPS[_ws.subject]}</span><span class="prob-b">${p.b}</span><span class="prob-eq">=</span>`;
  }
  updateAnswerDisplay('ws-answer-display', '');
  clearFeedback('ws-feedback');
  Voice.ask();
}

let _wsWaiting = false;

function submitWorksheetAnswer() {
  if (_wsWaiting || _wsAnswer === '') return;
  _wsWaiting = true;
  hush();
  const userAns = parseInt(_wsAnswer);
  const p = _ws.problems[_ws.index];
  const correct = userAns === p.answer;
  _ws.answers.push({ userAnswer: userAns, correct });

  const ss = State.subject(_ws.subject);
  ss.total++;
  State.data.totalProblems++; countDay(State.data, correct);
  if (!ss.levelStats[_ws.level]) ss.levelStats[_ws.level] = { total: 0, correct: 0 };
  ss.levelStats[_ws.level].total++;

  if (correct) {
    ss.correct++;
    ss.streak++;
    ss.bestStreak = Math.max(ss.bestStreak, ss.streak);
    ss.levelStats[_ws.level].correct++;
    Sound.playCorrect();
    showFeedback('ws-feedback', true, 'Correct!');
  } else {
    ss.streak = 0;
    Sound.playIncorrect();
    showFeedback('ws-feedback', false, `Answer: ${p.answer}`);
    speak(`${p.display} = ${p.answer}`);
  }

  Streak.update();
  State.save();
  _ws.index++;

  Voice.then(correct ? 600 : 1500, () => {
    _wsWaiting = false;
    if (_ws.index >= _ws.problems.length) {
      finishWorksheet();
    } else {
      renderWorksheetProblem();
    }
  });
}

function finishWorksheet() {
  const elapsed = Math.round((Date.now() - _ws.startTime) / 1000);
  const correctCount = _ws.answers.filter(a => a.correct).length;
  const total = _ws.problems.length;
  const accuracy = Math.round(correctCount / total * 100);

  State.data.history.push({
    date: new Date().toISOString().slice(0, 10),
    subject: _ws.subject,
    level: _ws.level,
    correct: correctCount,
    total,
    time: elapsed,
  });
  State.save();

  const extra = { worksheetDone: true };
  if (accuracy === 100) extra.worksheetPerfect = true;
  if (total >= 10 && elapsed < 60) extra.worksheetSpeed = true;
  Achievements.check(extra);
  checkAutoAdvance(_ws.subject);

  // store for results page
  _wsResults = { subject: _ws.subject, level: _ws.level, problems: _ws.problems, answers: _ws.answers, time: elapsed, correct: correctCount, total };
  Router.navigate('#results');
}

// ===== English =====
const English = createEnglish({
  sound: Sound,
  say,
  name: s => NAMES[s],
  color: s => SUBJECT_COLORS[s],
  go: hash => Router.navigate(hash),
  then: (ms, next) => Voice.then(ms, next),
  hears: () => store.sound && 'speechSynthesis' in window,
  showing: () => location.hash.startsWith('#english/'),
  record(subject, level, correct) {
    const s = State.subject(subject);
    const ls = s.levelStats[level] || (s.levelStats[level] = { total: 0, correct: 0 });
    s.total++; ls.total++; State.data.totalProblems++; countDay(State.data, correct);
    if (correct) { s.correct++; ls.correct++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak); } else s.streak = 0;
    Streak.update();
    State.save();
    Achievements.check();
  },
  finish(result) {
    State.data.history.push({ date: new Date().toISOString().slice(0, 10), ...result });
    State.save();
    if (result.correct === result.total) Confetti.launch();
    checkAutoAdvance(result.subject);
  },
});

function initEnglish(subject, level) {
  if (!ENGLISH[subject]?.[level]) { Router.navigate('#home'); return; }
  English.start(subject, level);
}

// ===== Results =====
let _wsResults = null;

function initResults() {
  if (!_wsResults) { Router.navigate('#home'); return; }
  const { subject, level, problems, answers, time, correct, total } = _wsResults;
  const accuracy = Math.round(correct / total * 100);

  // Stars
  let starCount;
  if (accuracy === 100) starCount = 5;
  else if (accuracy >= 90) starCount = 4;
  else if (accuracy >= 70) starCount = 3;
  else if (accuracy >= 50) starCount = 2;
  else starCount = 1;

  const starsEl = document.getElementById('result-stars');
  if (starsEl) {
    starsEl.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const star = document.createElement('span');
      star.className = 'result-star' + (i < starCount ? ' filled' : '');
      star.textContent = '\u2605';
      star.style.animationDelay = (i * 0.15) + 's';
      starsEl.appendChild(star);
    }
  }

  const scoreEl = document.getElementById('result-score');
  const accEl = document.getElementById('result-accuracy');
  const timeEl = document.getElementById('result-time');
  if (scoreEl) scoreEl.textContent = `${correct} / ${total}`;
  if (accEl) accEl.textContent = `${accuracy}%`;
  if (timeEl) {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    timeEl.textContent = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  }

  const listEl = document.getElementById('result-problems');
  if (listEl) {
    listEl.innerHTML = '';
    problems.forEach((p, i) => {
      const ans = answers[i];
      const row = document.createElement('div');
      row.className = 'result-row' + (ans.correct ? ' correct' : ' wrong');
      row.innerHTML = `
        <span class="result-icon">${ans.correct ? '\u2713' : '\u2717'}</span>
        <span class="result-problem" dir="ltr">${p.display} = ${ans.userAnswer}</span>
        ${!ans.correct ? `<span class="result-answer">(${p.answer})</span>` : ''}
      `;
      listEl.appendChild(row);
    });
  }

  if (accuracy === 100) {
    Confetti.launch();
  }

  // wire up buttons
  const retryBtn = document.getElementById('result-retry');
  const backBtn = document.getElementById('result-back');
  if (retryBtn) retryBtn.onclick = () => { showWorksheetSetup(subject, level); Router.showSection('worksheet-setup'); };
  if (backBtn) backBtn.onclick = () => Router.navigate(`#levels/${subject}`);
}

// ===== Dashboard =====
let _activityChart = null;
let _accuracyChart = null;

function initDashboard() {
  const d = State.data;
  const totalSolved = d.totalProblems;
  let totalCorrect = 0;
  Object.values(d.subjects).forEach(s => { totalCorrect += s.correct + s.games.correct; });
  const overallAcc = totalSolved > 0 ? Math.round(totalCorrect / totalSolved * 100) : 0;
  const bestStreak = Math.max(...Object.values(d.subjects).map(s => s.bestStreak), 0);

  setText('stats-total', totalSolved);
  setText('stats-accuracy', totalSolved > 0 ? overallAcc + '%' : '-');
  setText('stats-streak', d.dailyStreak);
  setText('stats-best-streak', bestStreak);

  // per-subject cards
  const progEl = document.getElementById('subject-progress');
  if (progEl) {
    progEl.innerHTML = '';
    for (const subj of SUBJECTS) {
      const s = d.subjects[subj];
      const acc = s.total > 0 ? Math.round(s.correct / s.total * 100) : 0;
      const card = document.createElement('div');
      card.className = 'dash-subject-card';
      card.style.borderInlineStartColor = SUBJECT_COLORS[subj];
      card.innerHTML = `
        <h4>${NAMES[subj]}</h4>
        <div class="dash-stat">Level <strong>${s.level}</strong></div>
        <div class="dash-stat">${s.total ? `${s.total} solved &middot; ${acc}% accuracy` : 'Not started'}</div>
        ${s.games.total ? `<div class="dash-stat">In the games: ${s.games.correct} of ${s.games.total} right</div>` : ''}
        <div class="dash-progress-bar"><div class="dash-progress-fill" style="width:${s.total ? s.level * 10 : 0}%;background:${SUBJECT_COLORS[subj]}"></div></div>
      `;
      progEl.appendChild(card);
    }
  }

  renderCharts();
}

function renderCharts() {
  if (typeof Chart === 'undefined') return;

  const done = State.data.days;
  const today = new Date();
  const days = [];
  const counts = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push(d.toLocaleDateString(arabic() ? 'ar' : 'en', { weekday: 'short' }));
    counts.push(done[key]?.total || 0);
  }

  // A chart with nothing to show gives way to a friendly line
  const show = (id, any) => { const c = document.getElementById(id); c.hidden = !any; c.nextElementSibling.hidden = any; return any && c; };
  _activityChart?.destroy(); _accuracyChart?.destroy(); _activityChart = _accuracyChart = null;

  const actCanvas = show('activity-chart', counts.some(Boolean));
  if (actCanvas) {
    _activityChart = new Chart(actCanvas, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{ label: tr('Problems solved'), data: counts, backgroundColor: '#6c5ce7', borderRadius: 6 }],
      },
      options: { responsive: true, maintainAspectRatio: false, animation: false, layout: { padding: { left: arabic() ? 16 : 0 } }, plugins: { legend: { display: false } }, scales: { x: { reverse: arabic() }, y: { position: arabic() ? 'right' : 'left', beginAtZero: true, ticks: { stepSize: 1 } } } },
    });
  }

  const recent = Object.keys(done).sort().slice(-10);      // the last ten days he practised
  const accCanvas = show('accuracy-chart', recent.length > 0);
  if (accCanvas) {
    _accuracyChart = new Chart(accCanvas, {
      type: 'line',
      data: {
        labels: recent.map(k => new Date(k + 'T12:00').toLocaleDateString(arabic() ? 'ar' : 'en', { day: 'numeric', month: 'short' })),
        datasets: [{ label: tr('Accuracy %'), data: recent.map(k => Math.round(done[k].correct / done[k].total * 100)), clip: false, pointRadius: 6, pointBackgroundColor: '#00b894', borderColor: '#00b894', backgroundColor: 'rgba(0,184,148,0.1)', fill: true, tension: 0.3 }],
      },
      options: { responsive: true, maintainAspectRatio: false, animation: false, layout: { padding: { left: arabic() ? 22 : 0, top: 8 } }, plugins: { legend: { display: false } }, scales: { x: { reverse: arabic() }, y: { position: arabic() ? 'right' : 'left', min: 0, max: 100 } } },
    });
  }
}

// ===== Achievements Page =====
function initAchievements() {
  const earned = State.data.achievements;
  const countEl = document.getElementById('achievements-count');
  if (countEl) countEl.textContent = `${earned.length} / ${ACHIEVEMENT_DEFS.length}`;

  const grid = document.getElementById('achievements-grid');
  if (!grid) return;
  grid.innerHTML = '';

  for (const def of ACHIEVEMENT_DEFS) {
    const unlocked = earned.includes(def.id);
    const card = document.createElement('div');
    card.className = 'achievement-card' + (unlocked ? ' unlocked' : ' locked');
    card.innerHTML = `
      <div class="achievement-icon">${unlocked ? def.icon : '\uD83D\uDD12'}</div>
      <div class="achievement-name">${def.name}</div>
      <div class="achievement-desc">${def.desc}</div>
    `;
    grid.appendChild(card);
  }
}

// ===== Shared UI helpers =====
function updateAnswerDisplay(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value || '\u00a0';
    el.classList.toggle('has-value', value.length > 0);
  }
}

function showFeedback(id, correct, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'feedback ' + (correct ? 'feedback-correct' : 'feedback-wrong');
  el.textContent = msg;
  localize(el);
}

function clearFeedback(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'feedback';
  el.textContent = '';
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// ===== Number Pad Handling =====
function handleNumInput(key, context) {
  Sound.playClick();
  if (context === 'practice') {
    if (_practice.waiting) return;
    if (key === 'backspace') {
      _practice.answer = _practice.answer.slice(0, -1);
    } else if (key === 'submit') {
      submitPracticeAnswer();
      return;
    } else if (key === 'negative') {
      if (_practice.answer === '') _practice.answer = '-';
      else if (_practice.answer === '-') _practice.answer = '';
    } else {
      if (_practice.answer.length < 6) _practice.answer += key;
    }
    updateAnswerDisplay('answer-display', _practice.answer);
  } else if (context === 'worksheet') {
    if (_wsWaiting) return;
    if (key === 'backspace') {
      _wsAnswer = _wsAnswer.slice(0, -1);
    } else if (key === 'submit') {
      submitWorksheetAnswer();
      return;
    } else if (key === 'negative') {
      if (_wsAnswer === '') _wsAnswer = '-';
      else if (_wsAnswer === '-') _wsAnswer = '';
    } else {
      if (_wsAnswer.length < 6) _wsAnswer += key;
    }
    updateAnswerDisplay('ws-answer-display', _wsAnswer);
  }
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  State.load();

  // Navigation links
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page || link.getAttribute('href')?.slice(1) || 'home';
      Router.navigate('#' + page);
    });
  });

  // Subject cards
  document.querySelectorAll('.subject-card').forEach(card => {
    card.addEventListener('click', () => {
      Router.navigate('#levels/' + card.dataset.subject);
    });
  });

  // Mode toggle
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Practice number pad
  document.querySelectorAll('.num-btn:not(.ws-num-btn)').forEach(btn => {
    btn.addEventListener('click', () => handleNumInput(btn.dataset.key, 'practice'));
  });

  // Worksheet number pad
  document.querySelectorAll('.ws-num-btn').forEach(btn => {
    btn.addEventListener('click', () => handleNumInput(btn.dataset.key, 'worksheet'));
  });

  // Worksheet setup size buttons
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      _ws.size = parseInt(btn.dataset.size);
    });
  });

  // Worksheet start button
  const wsStartBtn = document.getElementById('ws-start-btn');
  if (wsStartBtn) wsStartBtn.addEventListener('click', startWorksheet);

  // Worksheet setup close
  const wsCloseBtn = document.getElementById('ws-setup-close');
  if (wsCloseBtn) wsCloseBtn.addEventListener('click', () => {
    const overlay = document.getElementById('worksheet-setup');
    if (overlay) { overlay.classList.remove('active'); overlay.classList.add('hidden'); }
  });

  // Keyboard input
  document.addEventListener('keydown', (e) => {
    const hash = window.location.hash || '#home';
    const page = hash.slice(1).split('/')[0];

    if (page === 'practice') {
      if (e.key >= '0' && e.key <= '9') handleNumInput(e.key, 'practice');
      else if (e.key === 'Backspace') { e.preventDefault(); handleNumInput('backspace', 'practice'); }
      else if (e.key === 'Enter') handleNumInput('submit', 'practice');
      else if (e.key === '-') handleNumInput('negative', 'practice');
    }
    if (page === 'worksheet') {
      if (e.key >= '0' && e.key <= '9') handleNumInput(e.key, 'worksheet');
      else if (e.key === 'Backspace') { e.preventDefault(); handleNumInput('backspace', 'worksheet'); }
      else if (e.key === 'Enter') handleNumInput('submit', 'worksheet');
      else if (e.key === '-') handleNumInput('negative', 'worksheet');
    }
  });

  // Reset button
  const resetBtn = document.getElementById('reset-all');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset all progress? This cannot be undone.')) {
        State.reset();
        Router.navigate('#home');
        Toast.show('Progress reset', 'info');
      }
    });
  }

  // English or Arabic, shared with the games
  const langBtn = document.getElementById('lang');
  const showLanguage = () => {
    langBtn.textContent = arabic() ? 'English' : 'العربية';
    langBtn.lang = arabic() ? 'en' : 'ar';
    useLanguage();
  };
  langBtn.addEventListener('click', () => {
    Sound.playClick();
    toggleLanguage();
    showLanguage();
    if (location.hash === '#dashboard') renderCharts();
    Voice.ask();
  });

  // Reading aloud
  document.querySelectorAll('.say-again, .problem-display, #en-pic').forEach(b => b.addEventListener('click', () => {
    Voice.ask();
    if (arabic() && noArabicVoice()) {
      Toast.show('No Arabic voice was found on this device. You can add one in the text-to-speech settings.', 'info');
    }
  }));
  document.querySelectorAll('.sound-toggle').forEach(b => b.addEventListener('click', () => {
    setSound(!store.sound);
    Voice.showButtons();
    if (!store.sound) { stopSound(); hush(); }
    if (store.sound || location.hash.startsWith('#english/words/9')) Voice.ask();
  }));
  wireRecorder();
  wireMoving();
  // Ask the browser not to clear the progress when space runs low. Firefox would ask the child, so not there
  if (State.data.totalProblems && !/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});
  window.addEventListener('pagehide', () => { hush(); closeRecorder(); });
  Voice.showButtons();
  showLanguage();
  window.sullam = { missing };   // lists any text without Arabic, handy in the console

  // Router
  window.addEventListener('hashchange', () => Router.handleRoute());
  Router.handleRoute();
});
